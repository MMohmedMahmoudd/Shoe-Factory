import { supabase, unwrap } from '@/shared/lib/supabase/client';
import type { SizeQuantity } from '@/shared/lib/sizes';
import type { CustomerRow, OrderRow, PaymentRow } from '../types/order.types';

// Open statuses sort first in the enum, so the limit only ever drops old closed orders.
const ORDER_LIMIT = 300;

export const fetchOrders = () =>
    unwrap<OrderRow[]>(
        supabase()
            .from('sales_orders')
            .select(
                '*, customers(*), order_lines(id, colorway_id, unit_price, order_line_sizes(size, pairs), colorways(name_en, name_ar, swatch_hex, shoe_models(sku, name_en, name_ar, image_url)))',
            )
            .order('status')
            .order('created_at', { ascending: false })
            .limit(ORDER_LIMIT),
    );

/** Payments of the same orders as fetchOrders. */
export const fetchPayments = () =>
    unwrap<{ order_payments: PaymentRow[] }[]>(
        supabase()
            .from('sales_orders')
            .select('order_payments(*)')
            .order('status')
            .order('created_at', { ascending: false })
            .limit(ORDER_LIMIT),
    );

export const saveOrderRpc = (args: {
    p_order_id: string | null;
    p_customer_id: string;
    p_delivery_date: string;
    p_notes: string;
    p_lines: { colorway_id: string; unit_price: number; sizes: SizeQuantity[] }[];
}) => unwrap<string>(supabase().rpc('save_order', args));

export const setOrderStatusRpc = (args: { p_order_id: string; p_status: string }) =>
    unwrap<null>(supabase().rpc('set_order_status', args));

export const recordPaymentRpc = (args: {
    p_order_id: string;
    p_amount: number;
    p_method: string;
    p_reference: string;
    p_paid_on: string;
    p_account_id?: string;
}) => unwrap<null>(supabase().rpc('record_payment', args));

export const fetchCustomers = () =>
    unwrap<CustomerRow[]>(supabase().from('customers').select('*').order('name'));

export const upsertCustomer = (row: Omit<CustomerRow, 'id' | 'code'>, id?: string) => {
    const table = supabase().from('customers');
    return unwrap<null>(id ? table.update(row).eq('id', id) : table.insert(row));
};

export const deleteCustomer = (id: string) =>
    unwrap<null>(supabase().from('customers').delete().eq('id', id));
