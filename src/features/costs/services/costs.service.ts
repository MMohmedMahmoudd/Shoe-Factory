import * as api from './costs.api';
import type {
    AccountOption,
    BillInput,
    ModelCost,
    SupplierBalance,
    SupplierBill,
    SupplierPayment,
    SupplierPaymentInput,
} from '../types/costs.types';

export async function getModelCosts(): Promise<ModelCost[]> {
    const rows = await api.fetchModelCosts();
    return rows.map((row) => ({
        modelId: row.model_id,
        code: row.code,
        nameAr: row.name_ar,
        materialsCost: Number(row.materials_cost),
        labourCost: Number(row.labour_cost),
        totalCost: Number(row.total_cost),
        wholesalePrice: Number(row.wholesale_price),
        margin: Number(row.margin),
    }));
}

export async function getSupplierBalances(): Promise<SupplierBalance[]> {
    const rows = await api.fetchSupplierBalances();
    return rows.map((row) => ({
        supplierId: row.supplier_id,
        name: row.name,
        billed: Number(row.billed),
        paid: Number(row.paid),
        owed: Number(row.owed),
        oldestDue: row.oldest_due,
    }));
}

export const getActiveAccounts = (): Promise<AccountOption[]> => api.fetchActiveAccounts();

export async function getSupplierBills(supplierId: string): Promise<SupplierBill[]> {
    const rows = await api.fetchSupplierBills(supplierId);
    return rows.map((row) => ({
        id: row.id,
        billNumber: row.bill_number,
        amount: Number(row.amount),
        billDate: row.bill_date,
        dueDate: row.due_date,
        note: row.note,
    }));
}

export async function getSupplierPayments(supplierId: string): Promise<SupplierPayment[]> {
    const rows = await api.fetchSupplierPayments(supplierId);
    return rows.map((row) => ({
        id: row.id,
        amount: Number(row.amount),
        txnDate: row.txn_date,
        description: row.description,
    }));
}

export async function addSupplierBill(input: BillInput): Promise<void> {
    await api.addSupplierBillRpc({
        p_supplier: input.supplierId,
        p_number: input.number,
        p_amount: input.amount,
        p_bill_date: input.billDate,
        p_due: input.dueDate || null,
        p_note: input.note,
    });
}

export async function paySupplier(input: SupplierPaymentInput): Promise<void> {
    await api.paySupplierRpc({
        p_supplier: input.supplierId,
        p_account: input.accountId,
        p_amount: input.amount,
        p_description: input.description,
        p_date: input.date,
    });
}

/** A supplier bill is overdue when its oldest due date has passed and money is still owed. */
export const isOverdue = (balance: SupplierBalance, today: string) =>
    balance.owed > 0 && balance.oldestDue !== null && balance.oldestDue < today;
