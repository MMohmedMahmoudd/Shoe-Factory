'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { Columns3, Table2 } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { SmartImage } from '@/components/SmartImage';
import { useErp } from '@/lib/erp-store';

const STAGES = [
  { idx: 0, title: '1. Cutting (Clickers)', dotColor: 'bg-[#2563EB]' },
  { idx: 1, title: '2. Stitching / Upper Closing', dotColor: 'bg-[#495C95]' },
  { idx: 2, title: '3. Lasting & Assembly', dotColor: 'bg-[#D97706]' },
  { idx: 3, title: '4. Sole Attaching & Pressing', dotColor: 'bg-[#943700]' },
  { idx: 4, title: '5. Finishing, QC & Boxing', dotColor: 'bg-[#16A34A]' },
] as const;

export default function ProductionFloorKanbanPage() {
  const { kanbanBatches, globalSearch, advanceKanbanBatch } = useErp();

  const [viewMode, setViewMode] = useState<'kanban' | 'table'>('kanban');
  const [lineFilter, setLineFilter] = useState<string>('all');
  const [skuFilter, setSkuFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');

  const filteredBatches = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    return kanbanBatches.filter((b) => {
      const matchLine = lineFilter === 'all' || b.line === lineFilter;
      const matchSku = skuFilter === 'all' || b.sku === skuFilter;
      const matchPriority =
        priorityFilter === 'all' || b.priority === priorityFilter;
      const matchQuery =
        !q ||
        b.id.toLowerCase().includes(q) ||
        b.modelName.toLowerCase().includes(q) ||
        b.sku.toLowerCase().includes(q) ||
        b.colorway.toLowerCase().includes(q) ||
        b.lead.toLowerCase().includes(q);
      return matchLine && matchSku && matchPriority && matchQuery;
    });
  }, [kanbanBatches, lineFilter, skuFilter, priorityFilter, globalSearch]);

  const totalFilteredPairs = useMemo(
    () => filteredBatches.reduce((sum, b) => sum + b.pairs, 0),
    [filteredBatches]
  );

  return (
    <AppShell>
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <h1 className="text-[24px] leading-8 font-semibold text-[#0F172A] tracking-tight">
            Production Floor Kanban
          </h1>
          <p className="text-[12px] leading-4 text-[#475569]">
            5-stage footwear assembly pipeline • Shift A active across 3 assembly lines
          </p>
        </div>

        {/* View Toggle: Kanban Board / Table View */}
        <div
          role="group"
          aria-label="Pipeline view mode"
          className="inline-flex items-center gap-1 bg-white border border-[#E2E8F0] rounded-md p-1 shrink-0"
        >
          <button
            type="button"
            onClick={() => setViewMode('kanban')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-[12px] font-semibold transition-colors whitespace-nowrap ${
              viewMode === 'kanban'
                ? 'bg-[#2563EB] text-white'
                : 'text-[#475569] hover:bg-[#F1F5F9]'
            }`}
          >
            <Columns3 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Kanban Board</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('table')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-[12px] font-semibold transition-colors whitespace-nowrap ${
              viewMode === 'table'
                ? 'bg-[#2563EB] text-white'
                : 'text-[#475569] hover:bg-[#F1F5F9]'
            }`}
          >
            <Table2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Table View</span>
          </button>
        </div>
      </div>

      {/* Top Controls Bar */}
      <section
        aria-label="Pipeline Filters"
        className="bg-white border border-[#E2E8F0] rounded-md px-4 py-3 flex flex-wrap items-center justify-between gap-4"
      >
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label
              htmlFor="filter-line"
              className="text-[11px] font-semibold text-[#475569] whitespace-nowrap"
            >
              Line
            </label>
            <select
              id="filter-line"
              value={lineFilter}
              onChange={(e) => setLineFilter(e.target.value)}
              className="py-1.5 pl-3 pr-8 rounded border border-[#E2E8F0] bg-[#F8FAFC] text-[12px] text-[#0F172A] focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
            >
              <option value="all">All Lines</option>
              <option value="Line A">Line A</option>
              <option value="Line B">Line B</option>
              <option value="Line C">Line C</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label
              htmlFor="filter-sku"
              className="text-[11px] font-semibold text-[#475569] whitespace-nowrap"
            >
              Model SKU
            </label>
            <select
              id="filter-sku"
              value={skuFilter}
              onChange={(e) => setSkuFilter(e.target.value)}
              className="py-1.5 pl-3 pr-8 rounded border border-[#E2E8F0] bg-[#F8FAFC] text-[12px] text-[#0F172A] focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
            >
              <option value="all">All SKUs</option>
              <option value="SF-RUN-204">SF-RUN-204 (Apex Knit)</option>
              <option value="SF-BOT-108">SF-BOT-108 (Summit Boot)</option>
              <option value="SF-LOA-312">SF-LOA-312 (Metro Loafer)</option>
              <option value="SF-TRL-405">SF-TRL-405 (Ridge Hiker)</option>
            </select>
          </div>

          <div
            className="flex items-center gap-1.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded p-1"
            role="group"
            aria-label="Priority filter"
          >
            {(['all', 'Urgent', 'Normal'] as const).map((p) => {
              const active = priorityFilter === p;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPriorityFilter(p)}
                  className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors ${
                    active
                      ? 'bg-white text-[#0F172A] border border-[#E2E8F0]'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {p === 'all' ? 'All' : p}
                </button>
              );
            })}
          </div>
        </div>

        <span className="font-mono text-[12px] text-[#475569] tabular-nums">
          {filteredBatches.length} Active Batches • {totalFilteredPairs.toLocaleString()} Pairs
        </span>
      </section>

      {/* Kanban Board View */}
      {viewMode === 'kanban' ? (
        <section
          aria-label="5-Stage Footwear Pipeline"
          className="w-full overflow-x-auto pb-2"
        >
          <div className="flex gap-4 min-w-max items-start">
            {STAGES.map((stage) => {
              const cards = filteredBatches.filter((b) => b.stage === stage.idx);
              return (
                <div
                  key={stage.idx}
                  className="w-72 shrink-0 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md p-3 flex flex-col gap-3"
                >
                  <header className="flex items-center justify-between gap-2 pb-2 border-b border-[#E2E8F0]">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${stage.dotColor}`}
                      />
                      <h2 className="text-[14px] font-semibold text-[#0F172A] truncate">
                        {stage.title}
                      </h2>
                    </div>
                    <span className="shrink-0 font-mono text-[12px] text-[#475569] tabular-nums">
                      {cards.length}
                    </span>
                  </header>

                  <div className="flex flex-col gap-3">
                    {cards.map((card) => (
                      <article
                        key={card.id}
                        className="bg-white border border-[#E2E8F0] rounded-md p-3 flex flex-col gap-2.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[12px] text-[#2563EB] tabular-nums">
                            {card.id}
                          </span>
                          <span
                            className={`shrink-0 px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                              card.priority === 'Urgent'
                                ? 'bg-[#FEE2E2] text-[#7F1D1D]'
                                : card.priority === 'QC Ready'
                                ? 'bg-[#D1FAE5] text-[#065F46]'
                                : 'bg-[#F1F5F9] text-[#475569]'
                            }`}
                          >
                            {card.priority}
                          </span>
                        </div>

                        <div className="flex items-center gap-2.5">
                          <SmartImage
                            src={card.image}
                            alt={card.modelName}
                            className="w-9 h-9 rounded object-cover border border-[#E2E8F0] shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="text-[14px] font-semibold text-[#0F172A] truncate">
                              {card.modelName}
                            </p>
                            <p className="text-[12px] text-[#475569] truncate">
                              {card.colorway} • {card.line}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[12px] text-[#0F172A] tabular-nums">
                            {card.pairs} pairs
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[11px] font-semibold tabular-nums ${
                              card.daysInStage >= 3
                                ? 'bg-[#FEE2E2] text-[#7F1D1D]'
                                : card.daysInStage >= 2
                                ? 'bg-[#FEF3C7] text-[#78350F]'
                                : stage.idx === 4
                                ? 'bg-[#D1FAE5] text-[#065F46]'
                                : 'bg-[#F1F5F9] text-[#475569]'
                            }`}
                          >
                            {card.daysInStage.toFixed(1)}d in stage
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E2E8F0]">
                          <span className="text-[12px] text-[#475569] truncate">
                            Lead: {card.lead}
                          </span>
                          {stage.idx < 4 ? (
                            <button
                              type="button"
                              onClick={() => advanceKanbanBatch(card.id)}
                              className="text-[11px] font-semibold text-[#2563EB] hover:text-[#004AC6] whitespace-nowrap"
                            >
                              Advance Stage →
                            </button>
                          ) : (
                            <Link
                              href="/quality-control"
                              className="text-[11px] font-semibold text-[#065F46] hover:underline whitespace-nowrap"
                            >
                              Log QC →
                            </Link>
                          )}
                        </div>
                      </article>
                    ))}
                    {cards.length === 0 && (
                      <div className="py-6 px-3 text-center text-[12px] text-[#64748B] border border-dashed border-[#CBD5E1] rounded">
                        No batches in stage
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ) : (
        /* Table View */
        <section
          aria-label="Pipeline Table View"
          className="bg-white border border-[#E2E8F0] rounded-md overflow-hidden"
        >
          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-max text-left border-collapse">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
                  <th className="px-4 py-3 text-[11px] font-semibold text-[#475569]">
                    Batch ID
                  </th>
                  <th className="px-4 py-3 text-[11px] font-semibold text-[#475569]">
                    Model &amp; Color
                  </th>
                  <th className="px-4 py-3 text-[11px] font-semibold text-[#475569]">
                    Line
                  </th>
                  <th className="px-4 py-3 text-[11px] font-semibold text-[#475569] text-right">
                    Pairs
                  </th>
                  <th className="px-4 py-3 text-[11px] font-semibold text-[#475569]">
                    Current Stage
                  </th>
                  <th className="px-4 py-3 text-[11px] font-semibold text-[#475569]">
                    Team Lead
                  </th>
                  <th className="px-4 py-3 text-[11px] font-semibold text-[#475569]">
                    Priority
                  </th>
                  <th className="px-4 py-3 text-[11px] font-semibold text-[#475569] text-right">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {filteredBatches.map((card) => (
                  <tr key={card.id} className="hover:bg-[#F8FAFC]">
                    <td className="px-4 py-3 font-mono text-[12px] text-[#2563EB] tabular-nums">
                      {card.id}
                    </td>
                    <td className="px-4 py-3 text-[14px] font-semibold text-[#0F172A]">
                      {card.modelName} • {card.colorway}
                    </td>
                    <td className="px-4 py-3 text-[12px] text-[#475569]">
                      {card.line}
                    </td>
                    <td className="px-4 py-3 font-mono text-[12px] text-[#0F172A] text-right tabular-nums">
                      {card.pairs}
                    </td>
                    <td className="px-4 py-3 text-[12px] text-[#0F172A]">
                      {STAGES[card.stage]?.title}
                    </td>
                    <td className="px-4 py-3 text-[12px] text-[#475569]">
                      {card.lead}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                          card.priority === 'Urgent'
                            ? 'bg-[#FEE2E2] text-[#7F1D1D]'
                            : card.priority === 'QC Ready'
                            ? 'bg-[#D1FAE5] text-[#065F46]'
                            : 'bg-[#F1F5F9] text-[#475569]'
                        }`}
                      >
                        {card.priority}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {card.stage < 4 ? (
                        <button
                          type="button"
                          onClick={() => advanceKanbanBatch(card.id)}
                          className="text-[12px] font-semibold text-[#2563EB] hover:underline whitespace-nowrap"
                        >
                          Advance Stage →
                        </button>
                      ) : (
                        <Link
                          href="/quality-control"
                          className="text-[12px] font-semibold text-[#065F46] hover:underline whitespace-nowrap"
                        >
                          Log QC →
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </AppShell>
  );
}
