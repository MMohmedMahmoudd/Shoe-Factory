export const DEPARTMENTS = [
    'cutting',
    'stitching',
    'lasting',
    'sole_attaching',
    'finishing',
    'quality',
    'warehouse',
] as const;
export type Department = (typeof DEPARTMENTS)[number];

export type Employee = {
    id: string;
    code: string;
    fullName: string;
    department: Department;
    ratePerPair: number;
    phone: string;
    nationalId: string;
    hiredOn: string;
    isActive: boolean;
};

export type EmployeeInput = Omit<Employee, 'id'>;

export type ProductionLog = {
    id: string;
    employeeId: string;
    workDate: string;
    pairs: number;
    ratePerPair: number;
    deduction: number;
    note: string;
    isPaid: boolean;
};

export type PayrollRun = {
    id: string;
    periodStart: string;
    periodEnd: string;
    totalPairs: number;
    totalDeductions: number;
    totalNet: number;
    createdAt: string;
    paidOn: string | null;
};

export type EmployeeRow = {
    id: string;
    code: string;
    full_name: string;
    department: Department;
    rate_per_pair: number;
    phone: string;
    national_id: string;
    hired_on: string | null;
    is_active: boolean;
};

export type ProductionLogRow = {
    id: string;
    employee_id: string;
    work_date: string;
    pairs: number;
    rate_per_pair: number;
    deduction: number;
    note: string;
    payroll_run_id: string | null;
};

export type PayrollRunRow = {
    id: string;
    period_start: string;
    period_end: string;
    total_pairs: number;
    total_deductions: number;
    total_net: number;
    created_at: string;
    paid_on: string | null;
    paid_account_id: string | null;
};
