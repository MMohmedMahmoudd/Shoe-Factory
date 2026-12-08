'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, X } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useErp } from '@/lib/erp-store';
import { SIZE_RUN_TEMPLATES } from '@/lib/erp-data';

const EU_SIZES = ['EU 38', 'EU 39', 'EU 40', 'EU 41', 'EU 42', 'EU 43', 'EU 44', 'EU 45'];

export default function SizeRunMatrixPage() {
  const router = useRouter();
  const {
    models,
    matrixModelSku,
    setMatrixModelSku,
    matrixColorways,
    updateMatrixCell,
    applyMatrixTemplate,
    addMatrixColorway,
    createProductionBatch,
    showToast,
  } = useErp();

  const [selectedTemplateId, setSelectedTemplateId] = useState('mens-12');
  const [isAddCwOpen, setIsAddCwOpen] = useState(false);
  const [cwName, setCwName] = useState('');
  const [cwHex, setCwHex] = useState('#16A34A');

  const { rowTotals, colTotals, grandTotal } = useMemo(() => {
    const rTotals = matrixColorways.map((cw) =>
      cw.quantities.reduce((a, b) => a + b, 0)
    );
    const cTotals = EU_SIZES.map((_, colIdx) =>
      matrixColorways.reduce((sum, cw) => sum + (cw.quantities[colIdx] || 0), 0)
    );
    const gTotal = rTotals.reduce((a, b) => a + b, 0);
    return { rowTotals: rTotals, colTotals: cTotals, grandTotal: gTotal };
  }, [matrixColorways]);

  const handleSelectTemplate = (tplId: string, ratios: number[]) => {
    setSelectedTemplateId(tplId);
    applyMatrixTemplate(ratios);
  };

  const handleApplyToBatch = () => {
    const firstCw = matrixColorways[0]?.name || 'Assorted';
    createProductionBatch({
      sku: matrixModelSku,
      colorway: `${firstCw} (+${Math.max(0, matrixColorways.length - 1)})`,
      pairs: grandTotal || 120,
      line: 'Line A',
      priority: 'Normal',
      lead: 'Elena R.',
    });
    router.push('/production');
  };

  const handleAddColorwaySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cwName.trim()) return;
    addMatrixColorway(cwName, cwHex);
    setCwName('');
    setIsAddCwOpen(false);
  };

  return (
    <AppShell>
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <h1 className="text-[24px] leading-8 font-semibold text-[#0F172A] tracking-tight">
            Size-Run &amp; Colorway Matrix Configuration
          </h1>
          <p className="text-[12px] leading-4 text-[#475569]">
            Standardized EU size assortments and colorway allocations for batch cutting orders
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => showToast('Saved current carton ratio as custom preset')}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-white border border-[#E2E8F0] text-[#0F172A] hover:bg-[#F1F5F9] text-[14px] font-semibold transition-colors whitespace-nowrap"
          >
            Save Preset
          </button>
          <button
            type="button"
            onClick={handleApplyToBatch}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-[#2563EB] text-white hover:bg-[#004AC6] text-[14px] font-semibold transition-colors whitespace-nowrap"
          >
            Apply Matrix to Batch
          </button>
        </div>
      </div>

      {/* Card 1: Size Run Templates */}
      <section
        aria-label="Size Run Templates"
        className="bg-white border border-[#E2E8F0] rounded-md p-5 flex flex-col gap-4"
      >
        <header className="flex items-center justify-between gap-4">
          <div className="flex flex-col gap-0.5">
            <h2 className="text-[16px] font-semibold text-[#0F172A]">
              Size Run Templates
            </h2>
            <p className="text-[12px] text-[#475569]">
              Select a preset carton ratio to populate the colorway grid below
            </p>
          </div>
          <span className="font-mono text-[12px] text-[#475569]">
            EU Sizing Standard
          </span>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
          {SIZE_RUN_TEMPLATES.map((tpl) => {
            const active = selectedTemplateId === tpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => handleSelectTemplate(tpl.id, tpl.ratios)}
                className={`h-full text-left bg-white rounded-md p-4 flex flex-col justify-between gap-3 transition-colors border ${
                  active
                    ? 'border-[#2563EB] ring-1 ring-[#2563EB]'
                    : 'border-[#E2E8F0] hover:bg-[#F8FAFC]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 w-full">
                  <span className="text-[14px] font-semibold text-[#0F172A] truncate">
                    {tpl.name}
                  </span>
                  {active ? (
                    <span className="shrink-0 inline-flex items-center px-2 py-0.5 rounded-full bg-[#DBE1FF] text-[#182D63] text-[11px] font-semibold">
                      Active
                    </span>
                  ) : (
                    <span className="shrink-0 font-mono text-[12px] text-[#475569] tabular-nums">
                      {tpl.badgeText}
                    </span>
                  )}
                </div>
                <p className="font-mono text-[12px] text-[#475569] tabular-nums">
                  {tpl.ratioLabel}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Card 2: Interactive Size-Matrix Grid */}
      <section
        aria-label="Interactive Size-Matrix Grid"
        className="bg-white border border-[#E2E8F0] rounded-md overflow-hidden flex flex-col"
      >
        <header className="px-5 py-4 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-0.5">
            <h2 className="text-[16px] font-semibold text-[#0F172A]">
              Colorway × EU Size Allocation Grid
            </h2>
            <p className="text-[12px] text-[#475569]">
              Edit pair quantities directly per colorway and EU size; row and column totals update automatically
            </p>
          </div>
          <div className="flex items-center gap-3">
            <select
              value={matrixModelSku}
              onChange={(e) => setMatrixModelSku(e.target.value)}
              aria-label="Select model SKU for matrix"
              className="font-mono text-[12px] text-[#475569] px-2.5 py-1.5 rounded bg-[#F8FAFC] border border-[#E2E8F0]"
            >
              {models.map((m) => (
                <option key={m.sku} value={m.sku}>
                  Model: {m.sku}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setIsAddCwOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-white border border-[#E2E8F0] text-[12px] font-semibold text-[#0F172A] hover:bg-[#F1F5F9] transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Add Colorway</span>
            </button>
          </div>
        </header>

        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
                <th className="px-4 py-3 text-[11px] font-semibold text-[#475569] w-56">
                  Colorway
                </th>
                {EU_SIZES.map((sz) => (
                  <th
                    key={sz}
                    className="px-2 py-3 font-mono text-[12px] text-[#475569] text-center"
                  >
                    {sz}
                  </th>
                ))}
                <th className="px-4 py-3 text-[11px] font-semibold text-[#0F172A] text-right bg-[#F1F5F9]">
                  Row Total
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {matrixColorways.map((cw, rIdx) => (
                <tr key={cw.id} className="hover:bg-[#F8FAFC] transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        style={{ backgroundColor: cw.swatchHex }}
                        className="w-4 h-4 rounded-full border border-[#64748B] shrink-0"
                      />
                      <span className="text-[14px] font-semibold text-[#0F172A] whitespace-nowrap">
                        {cw.name}
                      </span>
                    </div>
                  </td>
                  {cw.quantities.map((qty, cIdx) => (
                    <td key={cIdx} className="px-2 py-2.5 text-center">
                      <input
                        type="number"
                        min={0}
                        value={qty}
                        onChange={(e) =>
                          updateMatrixCell(cw.id, cIdx, Number(e.target.value))
                        }
                        aria-label={`${cw.name} ${EU_SIZES[cIdx]}`}
                        className="w-16 text-center py-1 rounded border border-[#E2E8F0] bg-white font-mono text-[13px] text-[#0F172A] tabular-nums focus:outline-none focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
                      />
                    </td>
                  ))}
                  <td className="px-4 py-3 text-right bg-[#F8FAFC] font-mono text-[13px] font-bold text-[#0F172A] tabular-nums">
                    {rowTotals[rIdx].toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-[#F1F5F9] border-t border-[#E2E8F0]">
                <th
                  scope="row"
                  className="px-4 py-3 text-[12px] font-semibold text-[#0F172A]"
                >
                  Column Total
                </th>
                {colTotals.map((total, idx) => (
                  <td
                    key={idx}
                    className="px-2 py-3 text-center font-mono text-[13px] font-bold text-[#0F172A] tabular-nums"
                  >
                    {total.toLocaleString()}
                  </td>
                ))}
                <td className="px-4 py-3 text-right font-mono text-[13px] font-bold text-[#0F172A] tabular-nums bg-[#E2E8F0]">
                  {grandTotal.toLocaleString()}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      {/* Add Colorway Modal */}
      {isAddCwOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="w-full max-w-sm bg-white border border-[#E2E8F0] rounded-md shadow-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between bg-[#F8FAFC]">
              <h2 className="text-[16px] font-semibold text-[#0F172A]">
                Add Matrix Colorway
              </h2>
              <button
                type="button"
                onClick={() => setIsAddCwOpen(false)}
                className="text-[#64748B] hover:text-[#0F172A]"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddColorwaySubmit} className="p-5 flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[12px] font-semibold text-[#0F172A]">
                  Colorway Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Olive / Gum"
                  value={cwName}
                  onChange={(e) => setCwName(e.target.value)}
                  className="w-full py-2 px-3 rounded border border-[#E2E8F0] bg-[#F8FAFC] text-[14px]"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[12px] font-semibold text-[#0F172A]">
                  Swatch Color
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={cwHex}
                    onChange={(e) => setCwHex(e.target.value)}
                    className="w-10 h-10 rounded border border-[#E2E8F0] p-0.5 cursor-pointer"
                  />
                  <span className="font-mono text-[13px] text-[#475569]">{cwHex}</span>
                </div>
              </div>
              <div className="pt-2 flex items-center justify-end gap-3 border-t border-[#E2E8F0]">
                <button
                  type="button"
                  onClick={() => setIsAddCwOpen(false)}
                  className="px-4 py-2 rounded border border-[#E2E8F0] text-[13px] font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-[#2563EB] text-white text-[13px] font-semibold hover:bg-[#004AC6]"
                >
                  Add Colorway
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
