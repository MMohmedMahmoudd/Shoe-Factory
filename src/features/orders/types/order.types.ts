import type { SizeMap, SizeQuantity } from '@/shared/lib/sizes';

export const ORDER_STATUSES = [
    'pending',
    'production',
    'ready',
    'dispatched',
    'cancelled',
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_TERMS = ['cash', 'net_15', 'net_30', 'net_60'] as const;
export type PaymentTerms = (typeof PAYMENT_TERMS)[number];

export const PAYMENT_METHODS = ['cash', 'bank_transfer', 'cheque', 'instapay'] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export type Customer = {
    id: string;
    code: string;
    name: string;
    city: string;
    address: string;
    contactName: string;
    phone: string;
    email: string;
    taxNumber: string;
    paymentTerms: PaymentTerms;
    isActive: boolean;
};

export type CustomerInput = Omit<Customer, 'id' | 'code'>;

export type OrderLine = {
    id: string;
    colorwayId: string;
    unitPrice: number;
    sizes: SizeMap;
    pairs: number;
    sku: string;
    imageUrl: string;
    model: { nameEn: string; nameAr: string };
    colorway: { nameEn: string; nameAr: string };
    swatchHex: string;
};

export type Order = {
    id: string;
    code: string;
    status: OrderStatus;
    deliveryDate: string;
    vatRate: number;
    notes: string;
    createdAt: string;
    dispatchedAt: string | null;
    customer: Customer;
    lines: OrderLine[];
};

export type Payment = {
    id: string;
    orderId: string;
    amount: number;
    method: PaymentMethod;
    reference: string;
    paidOn: string;
};

export type OrderInput = {
    id: string | null;
    customerId: string;
    deliveryDate: string;
    notes: string;
    lines: { colorwayId: string; unitPrice: number; sizes: SizeMap }[];
};

export type CustomerRow = {
    id: string;
    code: string;
    name: string;
    city: string;
    address: string;
    contact_name: string;
    phone: string;
    email: string;
    tax_number: string;
    payment_terms: PaymentTerms;
    is_active: boolean;
};

export type OrderRow = {
    id: string;
    code: string;
    status: OrderStatus;
    delivery_date: string;
    vat_rate: number;
    notes: string;
    created_at: string;
    dispatched_at: string | null;
    customers: CustomerRow;
    order_lines: {
        id: string;
        colorway_id: string;
        unit_price: number;
        order_line_sizes: SizeQuantity[];
        colorways: {
            name_en: string;
            name_ar: string;
            swatch_hex: string;
            shoe_models: { sku: string; name_en: string; name_ar: string; image_url: string };
        };
    }[];
};

export type PaymentRow = {
    id: string;
    order_id: string;
    amount: number;
    method: PaymentMethod;
    reference: string;
    paid_on: string;
    created_at: string;
};
