// Runs the migrations and seed in an in-memory Postgres (PGlite) and checks the business rules
// and row level security. Supabase's `auth` schema and API roles are stubbed.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const db = new PGlite();

await db.exec(`
    create role anon nologin;
    create role authenticated nologin;
    create schema auth;
    create table auth.users (
        id uuid primary key default gen_random_uuid(),
        email text,
        raw_user_meta_data jsonb not null default '{}'
    );
    create function auth.uid() returns uuid language sql stable as
        $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema auth, public to anon, authenticated;
    grant execute on function auth.uid() to anon, authenticated;
    alter default privileges in schema public grant all on tables to anon, authenticated;
    alter default privileges in schema public grant all on sequences to anon, authenticated;
`);

for (const file of readdirSync(new URL('migrations/', root)).sort()) {
    await db.exec(read(`migrations/${file}`));
}
await db.exec(read('seed.sql'));

const one = async (sql, params) => (await db.query(sql, params)).rows[0];
const signUp = async (email) =>
    (await one('insert into auth.users (email) values ($1) returning id', [email])).id;

async function as(userId) {
    await db.exec('reset role');
    await db.query(`select set_config('request.jwt.claim.sub', $1, false)`, [userId ?? '']);
    await db.exec(`set role ${userId ? 'authenticated' : 'anon'}`);
}
const asOwner = () => db.exec('reset role');

let passed = 0;
async function test(name, fn) {
    try {
        await fn();
        passed += 1;
    } catch (error) {
        console.error(`FAIL ${name}\n`, error);
        process.exit(1);
    }
}
const rejects = (sql, params, pattern) => assert.rejects(db.query(sql, params), pattern);

const admin = await signUp('admin@factory.test');
const clerk = await signUp('clerk@factory.test');
const ids = async () => ({
    colorway: (await one(`select id from colorways where name_en = 'Triple White'`)).id,
    line: (await one(`select id from production_lines where code = 'A'`)).id,
    leather: (await one(`select id from materials where code = 'RM-LTH-310'`)).id,
});
const { colorway, line, leather } = await ids();
const sizes = JSON.stringify([{ size: 42, pairs: 10 }]);

await test('first user is admin, later users wait for approval', async () => {
    assert.deepEqual(await one('select role, is_active from profiles where id = $1', [admin]), {
        role: 'admin',
        is_active: true,
    });
    assert.equal((await one('select is_active from profiles where id = $1', [clerk])).is_active, false);
});

await test('anonymous callers reach nothing', async () => {
    await as(null);
    await rejects('select * from materials', [], /permission denied/);
    await rejects('select create_payroll_run(current_date, current_date)', [], /permission denied/);
});

await test('unapproved accounts see only their own profile', async () => {
    await as(clerk);
    assert.equal((await db.query('select * from materials')).rows.length, 0);
    assert.equal((await db.query('select * from profiles')).rows.length, 1);
    await rejects(`select receive_material($1, 1, 1, 'PO')`, [leather], /not_allowed/);
});

await test('users cannot promote themselves', async () => {
    await as(clerk);
    await db.query(`update profiles set role = 'admin', is_active = true where id = $1`, [clerk]);
    await asOwner();
    assert.equal((await one('select role from profiles where id = $1', [clerk])).role, 'viewer');
});

await test('the last admin cannot be demoted', async () => {
    await as(admin);
    await rejects(`update profiles set is_active = false where id = $1`, [admin], /last_admin/);
});

await test('roles limit what a member can do', async () => {
    await as(admin);
    await db.query(`update profiles set role = 'warehouse', is_active = true where id = $1`, [clerk]);
    await as(clerk);
    await db.query(`select receive_material($1, 5, 230, 'PO-1')`, [leather]);
    await rejects('select create_batch($1, $2, $3, current_date)', [colorway, line, sizes], /not_allowed/);
    assert.equal((await db.query('select * from employees')).rows.length, 0);
    assert.equal((await db.query('select * from order_payments')).rows.length, 0);
});

await test('stock balances cannot be written directly', async () => {
    await as(admin);
    await rejects('update materials set stock_qty = 999999 where id = $1', [leather], /permission denied/);
    await db.query('update materials set reorder_level = 10 where id = $1', [leather]);
    await db.query(`update finished_stock set pairs = 999999 where colorway_id = $1`, [colorway]);
    assert.equal((await one('select max(pairs) as m from finished_stock')).m, 280);
});

await test('material issue cannot go below zero', async () => {
    await as(admin);
    await rejects(`select adjust_material($1, 'issue', 10000000)`, [leather], /insufficient_stock/);
});

await test('batch lifecycle: issue, stages, QC gate, finished stock', async () => {
    await as(admin);
    const stock = async () =>
        Number((await one('select stock_qty from materials where id = $1', [leather])).stock_qty);
    const finished = async () =>
        (await one('select pairs from finished_stock where colorway_id = $1 and size = 42', [colorway]))
            .pairs;
    const before = await stock();
    const goods = await finished();

    const { id } = await one('select create_batch($1, $2, $3, current_date) as id', [colorway, line, sizes]);
    assert.equal(await stock(), before - 14); // 1.4 sqft x 10 pairs
    await rejects('select complete_batch($1, $2)', [id, sizes], /not_final_stage/);
    for (let i = 0; i < 4; i += 1) await db.query('select advance_batch($1)', [id]);
    await rejects('select advance_batch($1)', [id], /final_stage/);
    await rejects('select complete_batch($1, $2)', [id, sizes], /qc_required/);

    await db.query(`select record_inspection($1, 'finishing', 'QC', 10, '[]', 'none')`, [id]);
    await rejects(
        'select complete_batch($1, $2)',
        [id, JSON.stringify([{ size: 42, pairs: 11 }])],
        /invalid_quantity/,
    );
    await db.query('select complete_batch($1, $2)', [id, sizes]);
    assert.equal(await finished(), goods + 10);
    await rejects('select advance_batch($1)', [id], /batch_closed/);
});

await test('a rejected inspection blocks completion', async () => {
    await as(admin);
    const { id } = await one('select create_batch($1, $2, $3, current_date) as id', [colorway, line, sizes]);
    for (let i = 0; i < 4; i += 1) await db.query('select advance_batch($1)', [id]);
    const defects = JSON.stringify([{ type: 'glue_stain', count: 3 }]);
    await rejects(`select record_inspection($1, 'finishing', 'QC', 10, $2, 'none')`, [id, defects], /action_required/);
    await db.query(`select record_inspection($1, 'finishing', 'QC', 10, $2, 'scrap')`, [id, defects]);
    await rejects('select complete_batch($1, $2)', [id, sizes], /qc_required/);
});

await test('a batch without enough material changes nothing', async () => {
    await as(admin);
    const huge = JSON.stringify([{ size: 42, pairs: 1000000 }]);
    const count = async () => Number((await one('select count(*) from production_batches')).count);
    const before = await count();
    await rejects('select create_batch($1, $2, $3, current_date)', [colorway, line, huge], /insufficient_material/);
    assert.equal(await count(), before);
});

await test('cancelling at cutting returns the material', async () => {
    await as(admin);
    const stock = async () =>
        (await one('select stock_qty from materials where id = $1', [leather])).stock_qty;
    const before = await stock();
    const { id } = await one('select create_batch($1, $2, $3, current_date) as id', [colorway, line, sizes]);
    await db.query('select cancel_batch($1)', [id]);
    assert.equal(await stock(), before);
});

await test('orders: edit while pending, dispatch deducts stock once', async () => {
    await as(admin);
    const customer = (await one('select id from customers limit 1')).id;
    const lines = (pairs) =>
        JSON.stringify([{ colorway_id: colorway, unit_price: 100, sizes: [{ size: 43, pairs }] }]);
    const stock = async () =>
        (await one('select pairs from finished_stock where colorway_id = $1 and size = 43', [colorway]))
            .pairs;
    const before = await stock();

    const { id } = await one(`select save_order(null, $1, current_date, '', $2) as id`, [customer, lines(5)]);
    await db.query(`select save_order($1, $2, current_date, '', $3)`, [id, customer, lines(8)]);
    await rejects(`select set_order_status($1, 'dispatched')`, [id], /invalid_transition/);
    await db.query(`select set_order_status($1, 'ready')`, [id]);
    await rejects(`select save_order($1, $2, current_date, '', $3)`, [id, customer, lines(1)], /order_locked/);

    await rejects(`select record_payment($1, 913, 'cash')`, [id], /overpayment/); // 800 + 14% = 912
    await db.query(`select record_payment($1, 912, 'instapay')`, [id]);

    await db.query(`select set_order_status($1, 'dispatched')`, [id]);
    assert.equal(await stock(), before - 8);
    await rejects(`select set_order_status($1, 'dispatched')`, [id], /invalid_transition/);

    const big = await one(`select save_order(null, $1, current_date, '', $2) as id`, [customer, lines(100000)]);
    await db.query(`select set_order_status($1, 'ready')`, [big.id]);
    await rejects(`select set_order_status($1, 'dispatched')`, [big.id], /insufficient_stock/);
    assert.equal(await stock(), before - 8);
});

await test('payroll runs lock paid days and keep the rate of the day', async () => {
    await as(admin);
    const employee = (await one('select id from employees order by code limit 1')).id;
    await db.query('select save_production_log($1, current_date, 100, 10)', [employee]);
    await db.query('update employees set rate_per_pair = 99 where id = $1', [employee]);
    await db.query('select save_production_log($1, current_date, 120, 0)', [employee]);
    const log = await one(
        'select rate_per_pair, pairs from production_logs where employee_id = $1 and work_date = current_date',
        [employee],
    );
    assert.deepEqual([Number(log.rate_per_pair), log.pairs], [9.5, 120]);

    await db.query('select create_payroll_run(current_date - 30, current_date)');
    await rejects('select save_production_log($1, current_date, 1)', [employee], /payroll_locked/);
    await rejects('select create_payroll_run(current_date - 30, current_date)', [], /nothing_to_pay/);
});

await test('sizes run from 16 to 48', async () => {
    await asOwner();
    const { colorway } = await ids();
    const insert = 'insert into size_plan_cells (colorway_id, size, pairs) values ($1, $2, 1)';
    await db.query(insert, [colorway, 16]);
    await rejects(insert, [colorway, 15], /size_check/);
    await rejects(insert, [colorway, 49], /size_check/);
});

await test('one-size models use size 0 from stock to dispatch', async () => {
    await asOwner();
    const numbered = (await ids()).colorway;
    const model = (
        await one(`insert into shoe_models (sku, name_en, name_ar, category, one_size)
             values ('FREE-1', 'Slipper', 'شبشب', 'sandal', true) returning id`)
    ).id;
    const colorway = (
        await one(`insert into colorways (model_id, name_en, name_ar)
             values ($1, 'Black', 'أسود') returning id`, [model])
    ).id;
    const customer = (await one('select id from customers limit 1')).id;

    await as(admin);
    const stock = 'select set_finished_stock($1, $2)';
    const size = (value) => JSON.stringify([{ size: value, pairs: 10 }]);
    await rejects(stock, [colorway, size(40)], /wrong_size_kind/);
    await rejects(stock, [numbered, size(0)], /wrong_size_kind/);
    await db.query(stock, [colorway, size(0)]);

    const lines = JSON.stringify([
        { colorway_id: colorway, unit_price: 100, sizes: [{ size: 0, pairs: 4 }] },
    ]);
    const { id } = await one(
        'select save_order(null, $1, current_date + 5, $2, $3) as id',
        [customer, '', lines],
    );
    await db.query(`select set_order_status($1, 'ready')`, [id]);
    await db.query(`select set_order_status($1, 'dispatched')`, [id]);

    await asOwner();
    const left = await one('select pairs from finished_stock where colorway_id = $1', [colorway]);
    assert.equal(left.pairs, 6);
    await rejects('update shoe_models set one_size = false where id = $1', [model], /size_kind_locked/);
});

await test('accounts: books, closing lock, supplier balances, audit', async () => {
    await asOwner();
    await db.query(`update profiles set role = 'accountant', is_active = true where id = $1`, [clerk]);
    const cash = (await one(`select id from accounts where kind = 'cash'`)).id;
    const bank = (await one(`select id from accounts where kind = 'bank'`)).id;
    const rent = (await one(`select id from expense_categories where name = 'إيجار'`)).id;
    const extra = (await one(`select id from expense_categories where is_income`)).id;
    const supplier = (await one('select id from suppliers limit 1')).id;
    const balance = async (id) => Number((await one('select app.account_balance($1) as b', [id])).b);

    // Earlier order payments were posted to the books, cash and bank by method.
    assert.equal(await balance(bank), 912);

    await as(clerk);
    await rejects(`select add_expense($1, $2, 50, 'x', current_date)`, [cash, rent], /insufficient_funds/);
    await db.query(`select add_income($1, $2, 1000, 'opening', current_date)`, [cash, extra]);
    await rejects(`select add_income($1, $2, 5, 'x', current_date)`, [cash, rent], /not_found/);
    await db.query(`select add_expense($1, $2, 300, 'rent', current_date)`, [cash, rent]);
    await db.query(`select transfer_funds($1, $2, 200, '', current_date)`, [cash, bank]);
    await rejects(`select transfer_funds($1, $1, 1, '', current_date)`, [cash], /same_account/);
    await rejects(`select add_expense($1, $2, 1, 'x', current_date + 1)`, [cash, rent], /future_date/);
    await asOwner();
    assert.equal(await balance(cash), 500);
    assert.equal(await balance(bank), 1112);

    // Supplier balance: bills raise it, payments lower it, never below zero.
    await as(clerk);
    await rejects(`select pay_supplier($1, $2, 10, '', current_date)`, [supplier, cash], /overpayment/);
    await db.query(`select add_supplier_bill($1, 'B-1', 400, current_date, null, '')`, [supplier]);
    await db.query(`select pay_supplier($1, $2, 150, '', current_date)`, [supplier, cash]);
    const owed = await one(`select owed from report_supplier_balances() where supplier_id = $1`, [supplier]);
    assert.equal(Number(owed.owed), 250);

    // A mistake is cancelled, once.
    const rentTxn = (await one(`select id from cash_transactions where source = 'expense'`)).id;
    await db.query(`select reverse_transaction($1, 'typo')`, [rentTxn]);
    await rejects(`select reverse_transaction($1, '')`, [rentTxn], /already_reversed/);

    // Closing needs the variance explained and locks the day.
    await asOwner();
    const expected = await balance(cash);
    await as(clerk);
    await rejects(`select close_day($1, current_date, $2)`, [cash, expected - 10], /note_required/);
    await db.query(`select close_day($1, current_date, $2, 'short')`, [cash, expected - 10]);
    const closing = await one('select id, variance from daily_closings');
    assert.equal(Number(closing.variance), -10);
    await rejects(`select add_income($1, $2, 5, '', current_date)`, [cash, extra], /day_closed/);
    await rejects(`select close_day($1, current_date, 0)`, [cash], /day_closed/);

    // Only an admin reopens; everyone else is refused.
    await rejects('select reopen_day($1)', [closing.id], /not_allowed/);
    await as(admin);
    await db.query('select reopen_day($1)', [closing.id]);

    // Warehouse staff do not see the books; the audit log recorded the changes.
    await asOwner();
    await db.query(`update profiles set role = 'warehouse' where id = $1`, [clerk]);
    await as(clerk);
    assert.equal((await db.query('select * from cash_transactions')).rows.length, 0);
    await rejects('select * from report_cashflow(current_date, current_date)', [], /not_allowed/);
    await asOwner();
    assert.ok((await one(`select count(*)::int as n from audit_log where table_name = 'cash_transactions'`)).n > 5);
});

console.log(`${passed} database tests passed`);
