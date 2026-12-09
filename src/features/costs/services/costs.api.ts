import { supabase, unwrap } from '@/shared/lib/supabase/client';

const CAP = 200;

export type ModelCostRow = {
    model_id: string;
    code: string;
    name_ar: string;
    materials_cost: number | string;
    labour_cost: number | string;
    total_cost: number | string;
    wholesale_price: number | string;
    margin: number | string;
};

export type SupplierBalanceRow = {
    supplier_id: string;
    name: string;
    billed: number | string;
    paid: number | string;
    owed: number | string;
    oldest_due: string | null;
};

export const fetchModelCosts = () => unwrap<ModelCostRow[]>(supabase().rpc('report_model_costs'));

export const fetchSupplierBalances = () =>
    unwrap<SupplierBalanceRow[]>(supabase().rpc('report_supplier_balances'));

export const fetchActiveAccounts = () =>
    unwrap<{ id: string; name: string }[]>(
        supabase().from('accounts').select('id, name').eq('is_active', true).order('created_at'),
    );

export const fetchSupplierBills = (supplierId: string) =>
    unwrap<
        {
            id: string;
            bill_number: string;
            amount: number | string;
            bill_date: string;
            due_date: string | null;
            note: string;
        }[]
    >(
        supabase()
            .from('supplier_bills')
            .select('id, bill_number, amount, bill_date, due_date, note')
            .eq('supplier_id', supplierId)
            .order('bill_date', { ascending: false })
            .limit(CAP),
    );

export const fetchSupplierPayments = (supplierId: string) =>
    unwrap<{ id: string; amount: number | string; txn_date: string; description: string }[]>(
        supabase()
            .from('cash_transactions')
            .select('id, amount, txn_date, description')
            .eq('supplier_id', supplierId)
            .eq('source', 'supplier_payment')
            .order('txn_date', { ascending: false })
            .limit(CAP),
    );

export const addSupplierBillRpc = (args: {
    p_supplier: string;
    p_number: string;
    p_amount: number;
    p_bill_date: string;
    p_due: string | null;
    p_note: string;
}) => unwrap<string>(supabase().rpc('add_supplier_bill', args));

export const paySupplierRpc = (args: {
    p_supplier: string;
    p_account: string;
    p_amount: number;
    p_description: string;
    p_date: string;
}) => unwrap<string>(supabase().rpc('pay_supplier', args));
