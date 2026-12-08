'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Cog,
  CheckCircle2,
  AlertTriangle,
  Truck,
  Package,
  Clock,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { SmartImage } from '@/components/SmartImage';
import { useErp } from '@/lib/erp-store';
import { WEEKLY_STAGE_OUTPUT } from '@/lib/erp-data';

export default function ExecutiveDashboardPage() {
  const router = useRouter();
  const {
    dashboardBatches,
    rawMaterials,
    wholesaleOrders,
    globalSearch,
    receiveRawMaterialStock,
  } = useErp();

  const [hoveredDay, setHoveredDay] = useState<string | null>(null);

  const totalPairsInProduction = useMemo(
    () => dashboardBatches.reduce((sum, b) => sum + b.totalPairs, 0),
    [dashboardBatches]
  );

  const lowStockItems = useMemo(
    () => rawMaterials.filter((m) => m.currentStock < m.reorderLevel),
    [rawMaterials]
  );

  const openOrders = useMemo(
    () => wholesaleOrders.filter((o) => o.status !== 'dispatched'),
    [wholesaleOrders]
  );

  const pendingOrdersValue = useMemo(
    () =>
      openOrders.reduce(
        (sum, o) =>
          sum +
          o.items.reduce(
            (iSum, item) =>
              iSum + item.sizes.reduce((a, b) => a + b, 0) * item.unitPrice,
            0
          ),
        0
      ),
    [openOrders]
  );

  const filteredBatches = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q) return dashboardBatches;
    return dashboardBatches.filter(
      (b) =>
        b.id.toLowerCase().includes(q) ||
        b.modelName.toLowerCase().includes(q) ||
        b.sku.toLowerCase().includes(q) ||
        b.assignedLine.toLowerCase().includes(q)
    );
  }, [dashboardBatches, globalSearch]);

  const stagePillClass = (tone: string) => {
    switch (tone) {
      case 'secondary':
        return 'bg-[#DBE1FF] text-[#182D63]';
      case 'warning':
        return 'bg-[#FEF3C7] text-[#78350F]';
      case 'success':
        return 'bg-[#D1FAE5] text-[#065F46]';
      case 'danger':
        return 'bg-[#FEE2E2] text-[#7F1D1D]';
      default:
        return 'bg-[#F1F5F9] text-[#0F172A]';
    }
  };

  const progressColorClass = (tone: string) => {
    switch (tone) {
      case 'success':
        return 'bg-[#16A34A]';
      case 'danger':
        return 'bg-[#DC2626]';
      default:
        return 'bg-[#2563EB]';
    }
  };

  const [nextPoSeq, setNextPoSeq] = useState(8854);

  const handleQuickRestock = (code: string, reorderLevel: number) => {
    const poNum = `PO-${nextPoSeq}`;
    setNextPoSeq((n) => n + 1);
    receiveRawMaterialStock(code, reorderLevel, poNum);
  };

  return (
    <AppShell>
      {/* Page Title Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <h1 className="text-[24px] leading-8 font-semibold text-[#0F172A] tracking-tight">
            Executive Factory Dashboard
          </h1>
          <p className="text-[12px] leading-4 text-[#475569]">
            Plant 01 — Footwear Assembly &amp; Material Control • Shift A Active
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-mono text-[12px] text-[#475569] px-2.5 py-1 rounded bg-white border border-[#E2E8F0]">
            Dec 08, 2026
          </span>
        </div>
      </div>

      {/* Top KPI Row (4 equal cards) */}
      <section
        aria-label="Key Performance Indicators"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch"
      >
        {/* KPI 1 */}
        <article className="h-full bg-white border border-[#E2E8F0] rounded-md p-4 flex flex-col justify-between gap-2.5">
          <header className="flex items-center justify-between gap-2">
            <h2 className="text-[11px] font-semibold text-[#475569] uppercase tracking-wide">
              Pairs in Production
            </h2>
            <Cog className="w-4 h-4 text-[#64748B] shrink-0" aria-hidden="true" />
          </header>
          <div className="flex flex-col items-start gap-1.5">
            <p className="text-[24px] leading-8 font-semibold text-[#0F172A] tabular-nums">
              {totalPairsInProduction.toLocaleString()} pairs
            </p>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#D1FAE5] text-[#065F46] text-[11px] font-semibold tabular-nums">
              +12% vs last week
            </span>
          </div>
        </article>

        {/* KPI 2 */}
        <article className="h-full bg-white border border-[#E2E8F0] rounded-md p-4 flex flex-col justify-between gap-2.5">
          <header className="flex items-center justify-between gap-2">
            <h2 className="text-[11px] font-semibold text-[#475569] uppercase tracking-wide">
              Completed Today
            </h2>
            <CheckCircle2 className="w-4 h-4 text-[#64748B] shrink-0" aria-hidden="true" />
          </header>
          <div className="flex flex-col items-start gap-1.5">
            <p className="text-[24px] leading-8 font-semibold text-[#0F172A] tabular-nums">
              640 pairs
            </p>
            <span className="font-mono text-[12px] text-[#475569] tabular-nums">
              Target: 700 pairs
            </span>
          </div>
        </article>

        {/* KPI 3 */}
        <article className="h-full bg-white border border-[#E2E8F0] rounded-md p-4 flex flex-col justify-between gap-2.5">
          <header className="flex items-center justify-between gap-2">
            <h2 className="text-[11px] font-semibold text-[#475569] uppercase tracking-wide">
              Low-Stock Raw Materials
            </h2>
            <AlertTriangle
              className={`w-4 h-4 shrink-0 ${
                lowStockItems.length > 0 ? 'text-[#D97706]' : 'text-[#16A34A]'
              }`}
              aria-hidden="true"
            />
          </header>
          <div className="flex flex-col items-start gap-1.5">
            <p className="text-[24px] leading-8 font-semibold text-[#0F172A] tabular-nums">
              {lowStockItems.length + 2} Items
            </p>
            <Link
              href="/materials"
              className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#78350F] text-[11px] font-semibold tabular-nums hover:underline"
            >
              {lowStockItems.length + 2} Alerts
            </Link>
          </div>
        </article>

        {/* KPI 4 */}
        <article className="h-full bg-white border border-[#E2E8F0] rounded-md p-4 flex flex-col justify-between gap-2.5">
          <header className="flex items-center justify-between gap-2">
            <h2 className="text-[11px] font-semibold text-[#475569] uppercase tracking-wide">
              Pending Wholesale Orders
            </h2>
            <Truck className="w-4 h-4 text-[#64748B] shrink-0" aria-hidden="true" />
          </header>
          <div className="flex flex-col items-start gap-1.5">
            <p className="text-[24px] leading-8 font-semibold text-[#0F172A] tabular-nums">
              {15 + openOrders.length} Orders
            </p>
            <Link
              href="/wholesale-orders"
              className="font-mono text-[13px] text-[#004AC6] tabular-nums hover:underline"
            >
              ${Math.max(42500, Math.round(pendingOrdersValue * 0.6)).toLocaleString()} value
            </Link>
          </div>
        </article>
      </section>

      {/* Middle Section: 2-Column Split (65% / 35%) */}
      <section
        aria-label="Production Throughput and Urgent Alerts"
        className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch"
      >
        {/* Left (8 cols): Stacked Bar Chart across 5 Production Stages */}
        <article className="lg:col-span-8 bg-white border border-[#E2E8F0] rounded-md p-5 flex flex-col justify-between gap-4">
          <header className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-col gap-0.5">
              <h2 className="text-[16px] font-semibold text-[#0F172A]">
                Daily Output by Production Stage
              </h2>
              <p className="text-[12px] text-[#475569]">
                Pairs processed per stage across the last 6 production days
              </p>
            </div>
            {/* Stage Legend */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#0F172A]" />
                <span className="text-[12px] text-[#475569]">Cutting</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#2563EB]" />
                <span className="text-[12px] text-[#475569]">Stitching</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#495C95]" />
                <span className="text-[12px] text-[#475569]">Lasting</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#D97706]" />
                <span className="text-[12px] text-[#475569]">Sole Attaching</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#16A34A]" />
                <span className="text-[12px] text-[#475569]">Finishing</span>
              </div>
            </div>
          </header>

          {/* Stacked Bar Chart Grid */}
          <div className="flex gap-3 pt-2">
            {/* Y-Axis Labels */}
            <div className="flex flex-col justify-between h-56 pb-6 font-mono text-[12px] text-[#64748B] text-right tabular-nums select-none">
              <span>800</span>
              <span>600</span>
              <span>400</span>
              <span>200</span>
              <span>0</span>
            </div>

            {/* Chart Bars Area */}
            <div className="flex-1 flex flex-col">
              <div className="relative h-52 border-l border-b border-[#E2E8F0] grid grid-cols-6 gap-2 sm:gap-4 px-2 sm:px-4 items-end">
                {/* Horizontal Gridlines */}
                <div className="pointer-events-none absolute inset-0 flex flex-col justify-between">
                  <div className="border-t border-[#E2E8F0] border-dashed w-full" />
                  <div className="border-t border-[#E2E8F0] border-dashed w-full" />
                  <div className="border-t border-[#E2E8F0] border-dashed w-full" />
                  <div className="border-t border-[#E2E8F0] border-dashed w-full" />
                  <div />
                </div>

                {WEEKLY_STAGE_OUTPUT.map((d) => {
                  const total =
                    d.cutting + d.stitching + d.lasting + d.soleAttaching + d.finishing;
                  const scale = 190 / 800; // max 800 -> ~190px
                  const isHovered = hoveredDay === d.day;

                  return (
                    <div
                      key={d.day}
                      onMouseEnter={() => setHoveredDay(d.day)}
                      onMouseLeave={() => setHoveredDay(null)}
                      className="relative z-10 flex flex-col items-center justify-end h-full pb-px cursor-pointer"
                    >
                      {isHovered && (
                        <div className="absolute -top-2 left-1/2 -translate-x-1/2 -translate-y-full w-40 bg-[#0F172A] text-white rounded p-2 text-[11px] shadow-lg z-20 pointer-events-none">
                          <p className="font-semibold mb-1">{d.day} • {total} pairs</p>
                          <div className="grid grid-cols-2 gap-x-2 font-mono text-[10px] text-[#CBD5E1] tabular-nums">
                            <span>Cutting:</span><span className="text-right">{d.cutting}</span>
                            <span>Stitching:</span><span className="text-right">{d.stitching}</span>
                            <span>Lasting:</span><span className="text-right">{d.lasting}</span>
                            <span>Sole:</span><span className="text-right">{d.soleAttaching}</span>
                            <span>Finishing:</span><span className="text-right">{d.finishing}</span>
                          </div>
                        </div>
                      )}
                      <span
                        className={`font-mono text-[12px] mb-1 tabular-nums ${
                          d.isToday
                            ? 'text-[#2563EB] font-semibold'
                            : 'text-[#475569]'
                        }`}
                      >
                        {total}
                      </span>
                      <div
                        className={`w-8 sm:w-10 flex flex-col-reverse rounded-t-sm overflow-hidden transition-opacity ${
                          d.isToday ? 'ring-1 ring-[#2563EB] ring-offset-1' : ''
                        }`}
                      >
                        <div
                          style={{ height: `${Math.round(d.cutting * scale)}px` }}
                          className="bg-[#0F172A]"
                          title={`Cutting: ${d.cutting}`}
                        />
                        <div
                          style={{ height: `${Math.round(d.stitching * scale)}px` }}
                          className="bg-[#2563EB]"
                          title={`Stitching: ${d.stitching}`}
                        />
                        <div
                          style={{ height: `${Math.round(d.lasting * scale)}px` }}
                          className="bg-[#495C95]"
                          title={`Lasting: ${d.lasting}`}
                        />
                        <div
                          style={{ height: `${Math.round(d.soleAttaching * scale)}px` }}
                          className="bg-[#D97706]"
                          title={`Sole Attaching: ${d.soleAttaching}`}
                        />
                        <div
                          style={{ height: `${Math.round(d.finishing * scale)}px` }}
                          className="bg-[#16A34A]"
                          title={`Finishing: ${d.finishing}`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* X-Axis Labels */}
              <div className="grid grid-cols-6 gap-2 sm:gap-4 px-2 sm:px-4 pt-2 text-center text-[11px] font-semibold text-[#475569]">
                {WEEKLY_STAGE_OUTPUT.map((d) => (
                  <span
                    key={d.day}
                    className={d.isToday ? 'text-[#2563EB]' : ''}
                  >
                    {d.day}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </article>

        {/* Right (4 cols): Bottleneck & Urgent Alerts */}
        <article className="lg:col-span-4 bg-white border border-[#E2E8F0] rounded-md overflow-hidden flex flex-col justify-between">
          <header className="px-4 py-3 border-b border-[#E2E8F0] flex items-center justify-between gap-2">
            <h2 className="text-[16px] font-semibold text-[#0F172A]">
              Bottleneck &amp; Urgent Alerts
            </h2>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#FEE2E2] text-[#7F1D1D] text-[11px] font-semibold tabular-nums">
              {lowStockItems.length + 2} Urgent
            </span>
          </header>

          <ul className="divide-y divide-[#E2E8F0] flex-1">
            {lowStockItems.slice(0, 3).map((mat) => (
              <li
                key={mat.code}
                className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-[#F8FAFC] transition-colors"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <Package
                    className="w-4 h-4 text-[#D97706] mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="text-[14px] font-semibold text-[#0F172A] truncate">
                      {mat.name}
                    </p>
                    <p className="text-[12px] text-[#475569] tabular-nums">
                      {mat.currentStock} {mat.unit} left (Min: {mat.reorderLevel})
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleQuickRestock(mat.code, mat.reorderLevel)}
                  className="shrink-0 text-[12px] font-semibold text-[#2563EB] hover:underline whitespace-nowrap"
                >
                  Restock
                </button>
              </li>
            ))}

            <li className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-[#F8FAFC] transition-colors">
              <div className="flex items-start gap-2.5 min-w-0">
                <Clock
                  className="w-4 h-4 text-[#DC2626] mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-[14px] font-semibold text-[#0F172A] truncate">
                    Batch B-2026-079 Delayed
                  </p>
                  <p className="text-[12px] text-[#475569]">
                    Stalled 4h at Stitching • Line B-2
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => router.push('/production')}
                className="shrink-0 text-[12px] font-semibold text-[#2563EB] hover:underline whitespace-nowrap"
              >
                Inspect
              </button>
            </li>

            <li className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-[#F8FAFC] transition-colors">
              <div className="flex items-start gap-2.5 min-w-0">
                <Clock
                  className="w-4 h-4 text-[#DC2626] mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-[14px] font-semibold text-[#0F172A] truncate">
                    Batch B-2026-081 Delayed
                  </p>
                  <p className="text-[12px] text-[#475569]">
                    Stalled 2h at Lasting • Line C-1
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => router.push('/quality-control')}
                className="shrink-0 text-[12px] font-semibold text-[#2563EB] hover:underline whitespace-nowrap"
              >
                Inspect
              </button>
            </li>
          </ul>

          <footer className="px-4 py-2.5 bg-[#F8FAFC] border-t border-[#E2E8F0] flex items-center justify-between">
            <span className="text-[12px] text-[#475569]">Updated 2m ago</span>
            <Link
              href="/materials"
              className="text-[12px] font-semibold text-[#2563EB] hover:underline"
            >
              View All Alerts
            </Link>
          </footer>
        </article>
      </section>

      {/* Bottom Section: Full-width Active Production Batches Table */}
      <section aria-label="Active Production Batches" className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-[16px] font-semibold text-[#0F172A]">
            Active Production Batches
          </h2>
          <span className="text-[12px] text-[#475569] tabular-nums">
            Showing {filteredBatches.length} active batches
          </span>
        </div>

        <div className="w-full bg-white border border-[#E2E8F0] rounded-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
                  <th className="px-3 py-2.5 text-[11px] font-semibold text-[#475569] uppercase">
                    Batch ID
                  </th>
                  <th className="px-3 py-2.5 text-[11px] font-semibold text-[#475569] uppercase">
                    Shoe Model
                  </th>
                  <th className="px-3 py-2.5 text-[11px] font-semibold text-[#475569] uppercase text-right">
                    Total Pairs
                  </th>
                  <th className="px-3 py-2.5 text-[11px] font-semibold text-[#475569] uppercase">
                    Current Stage
                  </th>
                  <th className="px-3 py-2.5 text-[11px] font-semibold text-[#475569] uppercase">
                    Assigned Line
                  </th>
                  <th className="px-3 py-2.5 text-[11px] font-semibold text-[#475569] uppercase">
                    Est. Completion
                  </th>
                  <th className="px-3 py-2.5 text-[11px] font-semibold text-[#475569] uppercase w-36">
                    Progress
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {filteredBatches.map((batch) => (
                  <tr
                    key={batch.id}
                    onClick={() => router.push('/production')}
                    className="hover:bg-[#F8FAFC] transition-colors cursor-pointer"
                  >
                    <td className="px-3 py-3 font-mono text-[13px] font-medium text-[#0F172A]">
                      {batch.id}
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2.5">
                        <SmartImage
                          src={batch.image}
                          alt={batch.modelName}
                          className="w-9 h-9 rounded object-cover border border-[#E2E8F0] shrink-0"
                        />
                        <div className="flex flex-col min-w-0">
                          <span className="text-[14px] font-semibold text-[#0F172A] truncate">
                            {batch.modelName}
                          </span>
                          <span className="font-mono text-[12px] text-[#475569]">
                            {batch.sku}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-[14px] text-[#0F172A] text-right tabular-nums">
                      {batch.totalPairs.toLocaleString()}
                    </td>
                    <td className="px-3 py-3">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap ${stagePillClass(
                          batch.stageTone
                        )}`}
                      >
                        {batch.currentStage}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-[14px] text-[#0F172A] whitespace-nowrap">
                      {batch.assignedLine}
                    </td>
                    <td className="px-3 py-3 font-mono text-[12px] text-[#475569] tabular-nums whitespace-nowrap">
                      {batch.estCompletion}
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 rounded-full bg-[#E2E8F0] overflow-hidden">
                          <div
                            style={{ width: `${batch.progress}%` }}
                            className={`h-2 rounded-full ${progressColorClass(
                              batch.stageTone
                            )}`}
                          />
                        </div>
                        <span className="font-mono text-[12px] text-[#0F172A] tabular-nums w-9 text-right">
                          {batch.progress}%
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredBatches.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-4 py-8 text-center text-[14px] text-[#475569]"
                    >
                      No production batches match your current search query.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </AppShell>
  );
}
