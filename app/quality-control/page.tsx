'use client';

import React, { useState, useMemo } from 'react';
import { ClipboardCheck, ScanLine } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useErp } from '@/lib/erp-store';

const DEFECT_TYPES = [
  'Stitching Error',
  'Glue Stain',
  'Sole Separation',
  'Leather Scratch',
  'Size Mismatch',
] as const;

export default function QualityControlPage() {
  const {
    kanbanBatches,
    qcInspections,
    qcCounters,
    submitQcInspection,
    globalSearch,
  } = useErp();

  const batchOptions = useMemo(() => {
    const base = [
      { id: '#B-1036', model: 'Metro Suede Loafer', pairs: 260 },
      { id: '#B-1042', model: 'Apex Knit Runner', pairs: 240 },
      { id: '#B-1041', model: 'Summit Heritage Boot', pairs: 400 },
      { id: '#B-1039', model: 'Ridge Trail Hiker', pairs: 320 },
    ];
    const extras = kanbanBatches
      .filter((b) => !base.some((x) => x.id === b.id))
      .map((b) => ({ id: b.id, model: b.modelName, pairs: b.pairs }));
    return [...extras, ...base];
  }, [kanbanBatches]);

  const [selectedBatchVal, setSelectedBatchVal] = useState(
    '#B-1036|Metro Suede Loafer|260'
  );
  const [stage, setStage] = useState('5. Finishing, QC & Boxing');
  const [inspector, setInspector] = useState('Tariq Mensah');
  const [defects, setDefects] = useState<Record<string, number>>({
    'Stitching Error': 1,
    'Glue Stain': 2,
    'Sole Separation': 0,
    'Leather Scratch': 0,
    'Size Mismatch': 0,
  });

  const totalDefects = useMemo(
    () => Object.values(defects).reduce((a, b) => a + b, 0),
    [defects]
  );

  const passRate = useMemo(() => {
    const total = qcCounters.inspectedToday;
    const failed = qcCounters.reworkPairs + qcCounters.rejectedPairs;
    if (total <= 0) return 100;
    return ((total - failed) / total) * 100;
  }, [qcCounters]);

  const scrapRate = useMemo(() => {
    if (qcCounters.inspectedToday <= 0) return 0;
    return (qcCounters.rejectedPairs / qcCounters.inspectedToday) * 100;
  }, [qcCounters]);

  const filteredInspections = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q) return qcInspections;
    return qcInspections.filter(
      (i) =>
        i.batchId.toLowerCase().includes(q) ||
        i.model.toLowerCase().includes(q) ||
        i.inspector.toLowerCase().includes(q)
    );
  }, [qcInspections, globalSearch]);

  const adjustDefect = (name: string, delta: number) => {
    setDefects((prev) => ({
      ...prev,
      [name]: Math.max(0, (prev[name] || 0) + delta),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const [batchId, model, pairsStr] = selectedBatchVal.split('|');
    submitQcInspection({
      batchId,
      model,
      stage,
      inspector: inspector.trim() || 'Tariq Mensah',
      defectsFound: totalDefects,
      batchPairs: Number(pairsStr) || 240,
    });
  };

  return (
    <AppShell>
      {/* Page Title */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <h1 className="text-[24px] leading-8 font-semibold text-[#0F172A] tracking-tight">
            Quality Control &amp; Defect Inspection Log
          </h1>
          <p className="text-[12px] leading-4 text-[#475569]">
            AQL 1.5 inline &amp; final boxing inspection • Plant 01 QC Station
          </p>
        </div>
        <span className="font-mono text-[12px] text-[#475569] px-2.5 py-1 rounded bg-white border border-[#E2E8F0] tabular-nums">
          Shift A • Dec 08, 2026
        </span>
      </div>

      {/* Top Summary Strip (4 equal cards) */}
      <section
        aria-label="QC Summary Metrics"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch"
      >
        <article className="h-full bg-white border border-[#E2E8F0] rounded-md p-4 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-[#475569] uppercase tracking-wider">
              Pass Rate %
            </span>
            <span className="px-2 py-0.5 rounded-full bg-[#D1FAE5] text-[#065F46] text-[11px] font-semibold tabular-nums">
              +0.8%
            </span>
          </div>
          <span className="text-[36px] leading-[44px] font-semibold text-[#0F172A] tracking-tight tabular-nums">
            {passRate.toFixed(1)}%
          </span>
          <span className="text-[12px] text-[#475569]">
            Target: 95.5% AQL threshold
          </span>
        </article>

        <article className="h-full bg-white border border-[#E2E8F0] rounded-md p-4 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-[#475569] uppercase tracking-wider">
              Total Inspected Today
            </span>
            <ClipboardCheck className="w-4 h-4 text-[#2563EB]" aria-hidden="true" />
          </div>
          <span className="text-[36px] leading-[44px] font-semibold text-[#0F172A] tracking-tight tabular-nums">
            {qcCounters.inspectedToday.toLocaleString()}
          </span>
          <span className="text-[12px] text-[#475569]">
            Pairs across 6 active batches
          </span>
        </article>

        <article className="h-full bg-white border border-[#E2E8F0] rounded-md p-4 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-[#475569] uppercase tracking-wider">
              Rework Pairs
            </span>
            <span className="px-2 py-0.5 rounded-full bg-[#FEF3C7] text-[#78350F] text-[11px] font-semibold">
              Action Req.
            </span>
          </div>
          <span className="text-[36px] leading-[44px] font-semibold text-[#78350F] tracking-tight tabular-nums">
            {qcCounters.reworkPairs}
          </span>
          <span className="text-[12px] text-[#475569]">
            Sent back to Stitching / Pressing
          </span>
        </article>

        <article className="h-full bg-white border border-[#E2E8F0] rounded-md p-4 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[11px] font-semibold text-[#475569] whitespace-nowrap">
              Rejected / Scrap Pairs
            </span>
            <span className="px-1.5 py-0.5 rounded-full bg-[#FEE2E2] text-[#7F1D1D] text-[11px] font-semibold tabular-nums shrink-0">
              {scrapRate.toFixed(1)}%
            </span>
          </div>
          <span className="text-[36px] leading-[44px] font-semibold text-[#DC2626] tracking-tight tabular-nums">
            {qcCounters.rejectedPairs}
          </span>
          <span className="text-[12px] text-[#475569]">
            Logged for material write-off
          </span>
        </article>
      </section>

      {/* Main Split: Inspection Form (Left 40%) + Recent Inspections Table (Right 60%) */}
      <section
        aria-label="Inspection Entry and Log"
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
      >
        {/* Left (5 cols): Inspection Form Card */}
        <div className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-md p-5 flex flex-col gap-4">
          <header className="pb-3 border-b border-[#E2E8F0] flex items-center justify-between gap-2">
            <div className="flex flex-col gap-0.5">
              <h2 className="text-[16px] font-semibold text-[#0F172A]">
                Log Defect Inspection
              </h2>
              <p className="text-[12px] text-[#475569]">
                Record batch pass/defect counts at station
              </p>
            </div>
            <ScanLine className="w-4 h-4 text-[#2563EB]" aria-hidden="true" />
          </header>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="qc-batch"
                className="text-[11px] font-semibold text-[#0F172A]"
              >
                Select Batch ID
              </label>
              <select
                id="qc-batch"
                value={selectedBatchVal}
                onChange={(e) => setSelectedBatchVal(e.target.value)}
                className="w-full py-2 px-3 rounded border border-[#E2E8F0] bg-[#F8FAFC] text-[14px] text-[#0F172A] focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
              >
                {batchOptions.map((b) => (
                  <option key={b.id} value={`${b.id}|${b.model}|${b.pairs}`}>
                    {b.id} — {b.model} ({b.pairs} prs)
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="qc-stage"
                  className="text-[11px] font-semibold text-[#0F172A]"
                >
                  Production Stage
                </label>
                <select
                  id="qc-stage"
                  value={stage}
                  onChange={(e) => setStage(e.target.value)}
                  className="w-full py-2 px-3 rounded border border-[#E2E8F0] bg-[#F8FAFC] text-[12px] text-[#0F172A] focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
                >
                  <option>5. Finishing, QC &amp; Boxing</option>
                  <option>4. Sole Attaching &amp; Pressing</option>
                  <option>3. Lasting &amp; Assembly</option>
                  <option>2. Stitching / Upper Closing</option>
                  <option>1. Cutting (Clickers)</option>
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="qc-inspector"
                  className="text-[11px] font-semibold text-[#0F172A]"
                >
                  Inspector Name
                </label>
                <input
                  id="qc-inspector"
                  type="text"
                  value={inspector}
                  onChange={(e) => setInspector(e.target.value)}
                  className="w-full py-2 px-3 rounded border border-[#E2E8F0] bg-[#F8FAFC] text-[12px] text-[#0F172A] focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
                />
              </div>
            </div>

            {/* Quick-Tap Defect Counters */}
            <div className="flex flex-col gap-2 pt-1">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-[#0F172A] uppercase tracking-wider">
                  Defect Counters
                </span>
                <span className="font-mono text-[12px] text-[#DC2626] tabular-nums">
                  Total: {totalDefects} defects
                </span>
              </div>

              <div className="divide-y divide-[#E2E8F0] border border-[#E2E8F0] rounded-md bg-[#F8FAFC]">
                {DEFECT_TYPES.map((type) => (
                  <div
                    key={type}
                    className="px-3 py-2.5 flex items-center justify-between gap-2"
                  >
                    <span className="text-[14px] text-[#0F172A]">{type}</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => adjustDefect(type, -1)}
                        aria-label={`Decrease ${type}`}
                        className="w-7 h-7 rounded bg-white border border-[#E2E8F0] flex items-center justify-center text-[#0F172A] hover:bg-[#F1F5F9]"
                      >
                        −
                      </button>
                      <span className="w-6 text-center font-mono text-[13px] text-[#0F172A] tabular-nums">
                        {defects[type] || 0}
                      </span>
                      <button
                        type="button"
                        onClick={() => adjustDefect(type, 1)}
                        aria-label={`Increase ${type}`}
                        className="w-7 h-7 rounded bg-white border border-[#E2E8F0] flex items-center justify-center text-[#0F172A] hover:bg-[#F1F5F9]"
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded bg-[#2563EB] text-white hover:bg-[#004AC6] text-[14px] font-semibold transition-colors"
            >
              Submit QC Report
            </button>
          </form>
        </div>

        {/* Right (7 cols): Recent Inspections Table */}
        <div className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-md overflow-hidden flex flex-col">
          <header className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between gap-4">
            <div className="flex flex-col gap-0.5">
              <h2 className="text-[16px] font-semibold text-[#0F172A]">
                Recent Inspections
              </h2>
              <p className="text-[12px] text-[#475569]">
                Live QC audit trail across active floor batches
              </p>
            </div>
            <span className="font-mono text-[12px] text-[#475569] tabular-nums">
              {filteredInspections.length} entries today
            </span>
          </header>

          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-max text-left border-collapse">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
                  <th className="px-4 py-3 text-[11px] font-semibold text-[#475569]">
                    Timestamp
                  </th>
                  <th className="px-4 py-3 text-[11px] font-semibold text-[#475569]">
                    Batch ID
                  </th>
                  <th className="px-4 py-3 text-[11px] font-semibold text-[#475569]">
                    Model
                  </th>
                  <th className="px-4 py-3 text-[11px] font-semibold text-[#475569] text-right">
                    Passed Pairs
                  </th>
                  <th className="px-4 py-3 text-[11px] font-semibold text-[#475569] text-right">
                    Defects Found
                  </th>
                  <th className="px-4 py-3 text-[11px] font-semibold text-[#475569]">
                    Action Taken
                  </th>
                  <th className="px-4 py-3 text-[11px] font-semibold text-[#475569]">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {filteredInspections.map((log) => (
                  <tr key={log.id} className="hover:bg-[#F8FAFC]">
                    <td className="px-4 py-3 font-mono text-[12px] text-[#475569] tabular-nums">
                      {log.timestamp}
                    </td>
                    <td className="px-4 py-3 font-mono text-[12px] text-[#2563EB] tabular-nums">
                      {log.batchId}
                    </td>
                    <td className="px-4 py-3 text-[14px] font-semibold text-[#0F172A]">
                      {log.model}
                    </td>
                    <td className="px-4 py-3 font-mono text-[12px] text-[#0F172A] text-right tabular-nums">
                      {log.passedPairs}
                    </td>
                    <td
                      className={`px-4 py-3 font-mono text-[12px] text-right tabular-nums ${
                        log.defectsFound >= 10
                          ? 'text-[#DC2626] font-semibold'
                          : log.defectsFound > 0
                          ? 'text-[#78350F] font-semibold'
                          : 'text-[#0F172A]'
                      }`}
                    >
                      {log.defectsFound}
                    </td>
                    <td className="px-4 py-3 text-[12px] text-[#0F172A]">
                      {log.actionTaken}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                          log.status === 'Passed'
                            ? 'bg-[#D1FAE5] text-[#065F46]'
                            : log.status === 'Hold'
                            ? 'bg-[#FEF3C7] text-[#78350F]'
                            : 'bg-[#FEE2E2] text-[#7F1D1D]'
                        }`}
                      >
                        {log.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </AppShell>
  );
}
