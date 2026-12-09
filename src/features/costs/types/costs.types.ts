export type ModelCost = {
    modelId: string;
    code: string;
    nameAr: string;
    materialsCost: number;
    labourCost: number;
    totalCost: number;
    wholesalePrice: number;
    margin: number;
};

export type SupplierBalance = {
    supplierId: string;
    name: string;
    billed: number;
    paid: number;
    owed: number;
    oldestDue: string | null;
};

export type SupplierBill = {
    id: string;
    billNumber: string;
    amount: number;
    billDate: string;
    dueDate: string | null;
    note: string;
};

export type SupplierPayment = {
    id: string;
    amount: number;
    txnDate: string;
    description: string;
};

export type AccountOption = { id: string; name: string };

export type BillInput = {
    supplierId: string;
    number: string;
    amount: number;
    billDate: string;
    dueDate: string;
    note: string;
};

export type SupplierPaymentInput = {
    supplierId: string;
    accountId: string;
    amount: number;
    description: string;
    date: string;
};
