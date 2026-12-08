'use client';

import React, { useState, useMemo } from 'react';
import { Receipt, CheckCircle2, Clock, Printer, X } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { SmartImage } from '@/components/SmartImage';
import { useErp } from '@/lib/erp-store';
import { WholesaleOrder } from '@/lib/erp-data';

const TABS = [
  { key: 'all', label: 'All Orders (18)' },
  { key: 'pending', label: 'Pending Approval (4)' },
  { key: 'production', label: 'In Production (6)' },
  { key: 'ready', label: 'Ready to Ship (5)' },
  { key: 'dispatched', label: 'Dispatched (3)' },
] as const;

export default function WholesaleOrdersPage() {
  const { wholesaleOrders, globalSearch, updateWholesaleOrderStatus, showToast } =
    useErp();

  const [activeTab, setActiveTab] = useState<'all' | WholesaleOrder['status']>('all');
  const [selectedOrderId, setSelectedOrderId] = useState('#ORD-889');
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);

  const visibleOrders = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    return wholesaleOrders.filter((o) => {
      const matchTab = activeTab === 'all' || o.status === activeTab;
      const matchQuery =
        !q ||
        o.id.toLowerCase().includes(q) ||
        o.clientName.toLowerCase().includes(q) ||
        o.hub.toLowerCase().includes(q);
      return matchTab && matchQuery;
    });
  }, [wholesaleOrders, activeTab, globalSearch]);

  const activeOrder = useMemo(
    () =>
      visibleOrders.find((o) => o.id === selectedOrderId) ||
      visibleOrders[0] ||
      wholesaleOrders[0],
    [visibleOrders, selectedOrderId, wholesaleOrders]
  );

  const orderTotals = useMemo(() => {
    if (!activeOrder) return { pairs: 0, amount: 0 };
    return activeOrder.items.reduce(
      (acc, item) => {
        const pairs = item.sizes.reduce((a, b) => a + b, 0);
        return {
          pairs: acc.pairs + pairs,
          amount: acc.amount + pairs * item.unitPrice,
        };
      },
      { pairs: 0, amount: 0 }
    );
  }, [activeOrder]);

  return (
    <AppShell>
      {/* Page Title */}
      <div className="no-print flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <h1 className="text-[24px] leading-8 font-semibold text-[#0F172A] tracking-tight">
            B2B Wholesale Orders &amp; Dispatch
          </h1>
          <p className="text-[12px] leading-4 text-[#475569]">
            Order allocation against Finished Goods stock and outbound dispatch paperwork
          </p>
        </div>
        <span className="font-mono text-[12px] text-[#475569] px-2.5 py-1 rounded bg-white border border-[#E2E8F0] tabular-nums">
          18 Open Orders • $42,500
        </span>
      </div>

      {/* Order Status Tabs */}
      <nav
        aria-label="Order Status Tabs"
        className="no-print flex flex-wrap items-center gap-1.5 border-b border-[#E2E8F0] pb-3"
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setActiveTab(tab.key);
                const firstMatch = wholesaleOrders.find(
                  (o) => tab.key === 'all' || o.status === tab.key
                );
                if (firstMatch) setSelectedOrderId(firstMatch.id);
              }}
              className={`px-3.5 py-1.5 rounded text-[12px] font-semibold transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-[#2563EB] text-white'
                  : 'bg-white border border-[#E2E8F0] text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </nav>

      {/* Order Switcher Strip */}
      {visibleOrders.length > 1 && (
        <div className="no-print flex flex-wrap items-center gap-2">
          {visibleOrders.map((ord) => {
            const selected = activeOrder?.id === ord.id;
            return (
              <button
                key={ord.id}
                type="button"
                onClick={() => setSelectedOrderId(ord.id)}
                className={`px-3 py-1.5 rounded-md border text-[12px] font-medium transition-colors flex items-center gap-2 ${
                  selected
                    ? 'bg-white border-[#2563EB] ring-1 ring-[#2563EB] text-[#0F172A]'
                    : 'bg-white border-[#E2E8F0] text-[#475569] hover:bg-[#F8FAFC]'
                }`}
              >
                <span className="font-mono text-[#2563EB] font-semibold">{ord.id}</span>
                <span>{ord.clientName}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Order Detail & Fulfillment View */}
      {activeOrder && (
        <section
          aria-label="Order Detail and Fulfillment"
          className="no-print bg-white border border-[#E2E8F0] rounded-md overflow-hidden flex flex-col"
        >
          {/* Order Header */}
          <header className="px-5 py-4 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-4 bg-[#F8FAFC]">
            <div className="flex flex-wrap items-center gap-6">
              <div className="flex flex-col gap-0.5">
                <div className="flex items-center gap-2.5">
                  <h2 className="text-[20px] leading-7 font-semibold text-[#0F172A]">
                    {activeOrder.clientName}
                  </h2>
                  <span className="font-mono text-[12px] px-2 py-0.5 rounded bg-white border border-[#E2E8F0] text-[#2563EB] tabular-nums">
                    {activeOrder.id}
                  </span>
                </div>
                <span className="text-[12px] text-[#475569]">
                  {activeOrder.hub} • {activeOrder.accountNo}
                </span>
              </div>

              <div className="flex items-center gap-4 border-l border-[#E2E8F0] pl-5">
                <div className="flex flex-col">
                  <span className="text-[11px] font-semibold text-[#475569]">
                    Delivery Deadline
                  </span>
                  <span className="font-mono text-[13px] font-medium text-[#0F172A] tabular-nums">
                    {activeOrder.deliveryDeadline}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[11px] font-semibold text-[#475569]">
                    Payment Status
                  </span>
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold w-fit ${
                      activeOrder.paymentStatus === 'Paid in Full'
                        ? 'bg-[#D1FAE5] text-[#065F46]'
                        : 'bg-[#FEF3C7] text-[#78350F]'
                    }`}
                  >
                    {activeOrder.paymentStatus}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              {activeOrder.status !== 'dispatched' && (
                <button
                  type="button"
                  onClick={() =>
                    updateWholesaleOrderStatus(activeOrder.id, 'dispatched')
                  }
                  className="px-3.5 py-2 rounded border border-[#E2E8F0] bg-white text-[#0F172A] hover:bg-[#F1F5F9] text-[13px] font-semibold transition-colors whitespace-nowrap"
                >
                  Mark Dispatched
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsInvoiceModalOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded bg-[#2563EB] text-white hover:bg-[#004AC6] text-[14px] font-semibold transition-colors shrink-0 whitespace-nowrap"
              >
                <Receipt className="w-4 h-4" aria-hidden="true" />
                <span>Generate Invoice &amp; Packing List</span>
              </button>
            </div>
          </header>

          {/* Line-Item Table */}
          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-max text-left border-collapse">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
                  <th className="px-4 py-3 text-[11px] font-semibold text-[#475569]">
                    Model &amp; Colorway
                  </th>
                  {['39', '40', '41', '42', '43', '44', '45'].map((s) => (
                    <th
                      key={s}
                      className="px-2 py-3 font-mono text-[12px] text-[#475569] text-center"
                    >
                      {s}
                    </th>
                  ))}
                  <th className="px-4 py-3 text-[11px] font-semibold text-[#475569] text-right">
                    Total Pairs
                  </th>
                  <th className="px-4 py-3 text-[11px] font-semibold text-[#475569] text-right">
                    Line Total
                  </th>
                  <th className="px-4 py-3 text-[11px] font-semibold text-[#475569]">
                    Stock Availability
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {activeOrder.items.map((item) => {
                  const pairs = item.sizes.reduce((a, b) => a + b, 0);
                  const lineTotal = pairs * item.unitPrice;
                  const ready = item.stockStatus === 'Ready in Stock';
                  return (
                    <tr key={`${item.sku}-${item.colorway}`} className="hover:bg-[#F8FAFC]">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <SmartImage
                            src={item.image}
                            alt={item.modelName}
                            className="w-9 h-9 rounded object-cover border border-[#E2E8F0] shrink-0"
                          />
                          <div>
                            <p className="text-[14px] font-semibold text-[#0F172A]">
                              {item.modelName}
                            </p>
                            <p className="font-mono text-[12px] text-[#475569]">
                              {item.sku} • {item.colorway}
                            </p>
                          </div>
                        </div>
                      </td>
                      {item.sizes.map((qty, idx) => (
                        <td
                          key={idx}
                          className="px-2 py-3.5 text-center font-mono text-[12px] text-[#0F172A] tabular-nums"
                        >
                          {qty}
                        </td>
                      ))}
                      <td className="px-4 py-3.5 text-right font-mono text-[13px] text-[#0F172A] tabular-nums">
                        {pairs}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-[13px] text-[#0F172A] tabular-nums">
                        ${lineTotal.toLocaleString()}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap ${
                            ready
                              ? 'bg-[#D1FAE5] text-[#065F46]'
                              : 'bg-[#FEF3C7] text-[#78350F]'
                          }`}
                        >
                          {ready ? (
                            <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                          ) : (
                            <Clock className="w-3 h-3" aria-hidden="true" />
                          )}
                          {item.stockStatus}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="bg-[#F1F5F9] border-t border-[#E2E8F0]">
                  <th
                    scope="row"
                    colSpan={8}
                    className="px-4 py-3 text-right text-[12px] font-semibold text-[#0F172A]"
                  >
                    Order {activeOrder.id} Total
                  </th>
                  <td className="px-4 py-3 text-right font-mono text-[13px] font-semibold text-[#0F172A] tabular-nums">
                    {orderTotals.pairs.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-right text-[20px] font-semibold text-[#2563EB] tabular-nums">
                    ${orderTotals.amount.toLocaleString()}
                  </td>
                  <td className="px-4 py-3" />
                </tr>
              </tfoot>
            </table>
          </div>
        </section>
      )}

      {/* Invoice & Packing List Modal */}
      {isInvoiceModalOpen && activeOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="w-full max-w-2xl bg-white border border-[#E2E8F0] rounded-md shadow-xl overflow-hidden">
            <div className="no-print px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between bg-[#F8FAFC]">
              <h2 className="text-[16px] font-semibold text-[#0F172A]">
                Commercial Invoice &amp; Packing List — {activeOrder.id}
              </h2>
              <button
                type="button"
                onClick={() => setIsInvoiceModalOpen(false)}
                className="text-[#64748B] hover:text-[#0F172A]"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 flex flex-col gap-5 max-h-[65vh] overflow-y-auto">
              <div className="flex justify-between items-start border-b border-[#E2E8F0] pb-4">
                <div>
                  <p className="text-[18px] font-bold text-[#0F172A]">SoleFlow Manufacturing Ltd.</p>
                  <p className="text-[12px] text-[#475569]">Plant 01 • Warehouse Bay 02 Dispatch</p>
                </div>
                <div className="text-right font-mono text-[12px]">
                  <p className="font-bold text-[#0F172A]">INVOICE {activeOrder.id}</p>
                  <p className="text-[#475569]">Due: {activeOrder.deliveryDeadline}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-[12px]">
                <div>
                  <p className="font-semibold text-[#475569] uppercase">Bill / Ship To</p>
                  <p className="font-semibold text-[#0F172A] text-[14px]">{activeOrder.clientName}</p>
                  <p className="text-[#475569]">{activeOrder.hub}</p>
                  <p className="font-mono text-[#475569]">{activeOrder.accountNo}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-[#475569] uppercase">Terms &amp; Summary</p>
                  <p className="text-[#0F172A]">{activeOrder.paymentStatus}</p>
                  <p className="font-mono text-[#0F172A]">{Math.ceil(orderTotals.pairs / 12)} Master Cartons ({orderTotals.pairs} prs)</p>
                </div>
              </div>

              <table className="w-full text-left border-collapse border border-[#E2E8F0]">
                <thead>
                  <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
                    <th className="p-2.5 text-[11px] font-semibold text-[#475569]">SKU &amp; Model</th>
                    <th className="p-2.5 text-[11px] font-semibold text-[#475569] text-right">Pairs</th>
                    <th className="p-2.5 text-[11px] font-semibold text-[#475569] text-right">Unit Price</th>
                    <th className="p-2.5 text-[11px] font-semibold text-[#475569] text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {activeOrder.items.map((item) => {
                    const pairs = item.sizes.reduce((a, b) => a + b, 0);
                    return (
                      <tr key={item.sku}>
                        <td className="p-2.5 text-[12px]">
                          <span className="font-semibold text-[#0F172A]">{item.modelName}</span>{' '}
                          <span className="font-mono text-[#475569]">({item.sku})</span>
                        </td>
                        <td className="p-2.5 text-right font-mono text-[12px] tabular-nums">{pairs}</td>
                        <td className="p-2.5 text-right font-mono text-[12px] tabular-nums">${item.unitPrice.toFixed(2)}</td>
                        <td className="p-2.5 text-right font-mono text-[12px] font-semibold tabular-nums">
                          ${(pairs * item.unitPrice).toLocaleString()}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              <div className="flex justify-end items-baseline gap-4 pt-2">
                <span className="text-[12px] font-semibold text-[#475569] uppercase">Invoice Total</span>
                <span className="text-[22px] font-bold text-[#2563EB] tabular-nums">
                  ${orderTotals.amount.toLocaleString()}
                </span>
              </div>
            </div>

            <div className="no-print px-5 py-3.5 border-t border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsInvoiceModalOpen(false)}
                className="px-4 py-2 rounded border border-[#E2E8F0] bg-white text-[13px] font-semibold"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  if (typeof window !== 'undefined') window.print();
                  showToast(`Printed packing list & invoice for ${activeOrder.id}`);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded bg-[#2563EB] text-white text-[13px] font-semibold hover:bg-[#004AC6]"
              >
                <Printer className="w-4 h-4" />
                <span>Print Document</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
