import { fromSizeMap, toSizeMap, totalPairs } from '@/shared/lib/sizes';
import * as api from './order.api';
import type {
    Customer,
    CustomerInput,
    CustomerRow,
    Order,
    OrderInput,
    OrderStatus,
    Payment,
    PaymentMethod,
} from '../types/order.types';

const mapCustomer = (row: CustomerRow): Customer => ({
    id: row.id,
    code: row.code,
    name: row.name,
    city: row.city,
    address: row.address,
    contactName: row.contact_name,
    phone: row.phone,
    email: row.email,
    taxNumber: row.tax_number,
    paymentTerms: row.payment_terms,
    isActive: row.is_active,
});

export async function getOrders(): Promise<Order[]> {
    const rows = await api.fetchOrders();
    rows.sort((a, b) => b.created_at.localeCompare(a.created_at));
    return rows.map((row) => ({
        id: row.id,
        code: row.code,
        status: row.status,
        deliveryDate: row.delivery_date,
        vatRate: Number(row.vat_rate),
        notes: row.notes,
        createdAt: row.created_at,
        dispatchedAt: row.dispatched_at,
        customer: mapCustomer(row.customers),
        lines: row.order_lines
            .map((line) => {
                const sizes = toSizeMap(line.order_line_sizes);
                const colorway = line.colorways;
                const model = colorway.shoe_models;
                return {
                    id: line.id,
                    colorwayId: line.colorway_id,
                    unitPrice: Number(line.unit_price),
                    sizes,
                    pairs: totalPairs(sizes),
                    sku: model.sku,
                    imageUrl: model.image_url,
                    model: { nameEn: model.name_en, nameAr: model.name_ar },
                    colorway: { nameEn: colorway.name_en, nameAr: colorway.name_ar },
                    swatchHex: colorway.swatch_hex,
                };
            })
            .sort((a, b) => a.sku.localeCompare(b.sku)),
    }));
}

export async function getPayments(): Promise<Payment[]> {
    const rows = (await api.fetchPayments())
        .flatMap((order) => order.order_payments)
        .sort(
            (a, b) =>
                a.paid_on.localeCompare(b.paid_on) || a.created_at.localeCompare(b.created_at),
        );
    return rows.map((row) => ({
        id: row.id,
        orderId: row.order_id,
        amount: Number(row.amount),
        method: row.method,
        reference: row.reference,
        paidOn: row.paid_on,
    }));
}

export async function saveOrder(input: OrderInput): Promise<string> {
    return api.saveOrderRpc({
        p_order_id: input.id,
        p_customer_id: input.customerId,
        p_delivery_date: input.deliveryDate,
        p_notes: input.notes,
        p_lines: input.lines.map((line) => ({
            colorway_id: line.colorwayId,
            unit_price: line.unitPrice,
            sizes: fromSizeMap(line.sizes),
        })),
    });
}

export async function setOrderStatus(input: {
    orderId: string;
    status: OrderStatus;
}): Promise<void> {
    await api.setOrderStatusRpc({ p_order_id: input.orderId, p_status: input.status });
}

export async function recordPayment(input: {
    orderId: string;
    amount: number;
    method: PaymentMethod;
    reference: string;
    paidOn: string;
    accountId?: string;
}): Promise<void> {
    await api.recordPaymentRpc({
        p_account_id: input.accountId || undefined,
        p_order_id: input.orderId,
        p_amount: input.amount,
        p_method: input.method,
        p_reference: input.reference,
        p_paid_on: input.paidOn,
    });
}

export async function getCustomers(): Promise<Customer[]> {
    return (await api.fetchCustomers()).map(mapCustomer);
}

export async function saveCustomer(input: CustomerInput, id?: string): Promise<void> {
    await api.upsertCustomer(
        {
            name: input.name,
            city: input.city,
            address: input.address,
            contact_name: input.contactName,
            phone: input.phone,
            email: input.email,
            tax_number: input.taxNumber,
            payment_terms: input.paymentTerms,
            is_active: input.isActive,
        },
        id,
    );
}

export async function removeCustomer(id: string): Promise<void> {
    await api.deleteCustomer(id);
}
