'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { Search, Plus, Trash2, Grid3X3, X } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { SmartImage } from '@/components/SmartImage';
import { useErp } from '@/lib/erp-store';

export default function ShoeModelsBomPage() {
  const { models, addBomItem, removeBomItem, showToast, setMatrixModelSku } = useErp();

  const [selectedSku, setSelectedSku] = useState(models[0]?.sku || 'SF-RUN-204');
  const [modelSearch, setModelSearch] = useState('');
  const [catFilter, setCatFilter] = useState<'All' | 'Sneaker' | 'Boot' | 'Casual'>('All');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Add Material Modal state
  const [matName, setMatName] = useState('');
  const [matCategory, setMatCategory] = useState('Upper Leather');
  const [matUnit, setMatUnit] = useState('sq.ft');
  const [matQty, setMatQty] = useState(1.0);
  const [matUnitCost, setMatUnitCost] = useState(3.25);

  const filteredModels = useMemo(() => {
    const q = modelSearch.trim().toLowerCase();
    return models.filter((m) => {
      const matchesCat = catFilter === 'All' || m.category === catFilter;
      const matchesSearch =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.sku.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [models, modelSearch, catFilter]);

  const activeModel = useMemo(
    () => models.find((m) => m.sku === selectedSku) || models[0],
    [models, selectedSku]
  );

  const calcModelCost = (bom: typeof activeModel.bom) =>
    bom.reduce((sum, item) => sum + item.qtyPerPair * item.unitCost, 0);

  const activeTotalCost = calcModelCost(activeModel.bom);
  const grossMarginPct =
    activeModel.wholesalePrice > 0
      ? ((activeModel.wholesalePrice - activeTotalCost) / activeModel.wholesalePrice) * 100
      : 0;

  const handleExportBom = () => {
    const rows = [
      ['SKU', 'Model Name', 'Material Name', 'Category', 'Unit', 'Qty/Pair', 'Unit Cost', 'Cost/Pair'],
      ...activeModel.bom.map((b) => [
        activeModel.sku,
        activeModel.name,
        b.materialName,
        b.category,
        b.unit,
        b.qtyPerPair.toFixed(2),
        b.unitCost.toFixed(2),
        (b.qtyPerPair * b.unitCost).toFixed(2),
      ]),
      ['', '', 'TOTAL MANUFACTURING COST PER PAIR', '', '', '', '', activeTotalCost.toFixed(2)],
    ];
    const csv = rows.map((r) => r.map((v) => `"${v}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeModel.sku}_BOM.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${activeModel.sku}_BOM.csv`);
  };

  const handleAddBomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!matName.trim()) return;
    addBomItem(activeModel.sku, {
      materialName: matName.trim(),
      category: matCategory,
      unit: matUnit,
      qtyPerPair: Number(matQty) || 1,
      unitCost: Number(matUnitCost) || 0,
    });
    setMatName('');
    setIsAddModalOpen(false);
  };

  return (
    <AppShell>
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <h1 className="text-[24px] leading-8 font-semibold text-[#0F172A] tracking-tight">
            Shoe Models &amp; Bill of Materials
          </h1>
          <p className="text-[12px] leading-4 text-[#475569]">
            Standardized per-pair material specifications and unit manufacturing costs
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/size-matrix"
            onClick={() => setMatrixModelSku(activeModel.sku)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-white border border-[#E2E8F0] text-[#0F172A] hover:bg-[#F1F5F9] text-[14px] font-semibold transition-colors whitespace-nowrap"
          >
            <Grid3X3 className="w-4 h-4 text-[#475569]" aria-hidden="true" />
            <span>Size-Run Matrix</span>
          </Link>
          <button
            type="button"
            onClick={handleExportBom}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-white border border-[#E2E8F0] text-[#0F172A] hover:bg-[#F1F5F9] text-[14px] font-semibold transition-colors whitespace-nowrap"
          >
            <span>Export BOM Sheet</span>
          </button>
        </div>
      </div>

      {/* Master-Detail Container */}
      <div className="flex-1 flex flex-col lg:flex-row gap-5 items-stretch">
        {/* Left Panel (320px): Searchable List of Shoe Models */}
        <section
          aria-label="Shoe Models Catalog"
          className="w-full lg:w-80 shrink-0 bg-white border border-[#E2E8F0] rounded-md flex flex-col overflow-hidden"
        >
          <div className="p-3 border-b border-[#E2E8F0] flex flex-col gap-2.5">
            <div className="relative flex items-center">
              <Search
                className="w-4 h-4 text-[#64748B] absolute left-3 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={modelSearch}
                onChange={(e) => setModelSearch(e.target.value)}
                aria-label="Filter shoe models"
                placeholder="Filter by SKU or model..."
                className="w-full pl-9 pr-3 py-1.5 rounded bg-[#F8FAFC] border border-[#E2E8F0] text-[12px] text-[#0F172A] placeholder:text-[#64748B] focus:outline-none focus:bg-white focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
              />
            </div>

            <div className="flex items-center gap-1.5" role="group" aria-label="Category filter">
              {(['All', 'Sneaker', 'Boot', 'Casual'] as const).map((cat) => {
                const active = catFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCatFilter(cat)}
                    className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors ${
                      active
                        ? 'bg-[#0F172A] text-white'
                        : 'bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-2 flex flex-col gap-1.5 overflow-y-auto">
            {filteredModels.map((model) => {
              const isSelected = model.sku === activeModel.sku;
              const unitCost = calcModelCost(model.bom);
              return (
                <button
                  key={model.sku}
                  type="button"
                  onClick={() => setSelectedSku(model.sku)}
                  className={`w-full text-left rounded-md p-2.5 flex items-center gap-3 transition-colors border ${
                    isSelected
                      ? 'bg-white border-[#2563EB] ring-1 ring-[#2563EB]'
                      : 'bg-white border-[#E2E8F0] hover:bg-[#F8FAFC]'
                  }`}
                >
                  <SmartImage
                    src={model.image}
                    alt={model.name}
                    className="w-12 h-12 rounded object-cover border border-[#E2E8F0] shrink-0"
                  />
                  <div className="min-w-0 flex-1 flex flex-col gap-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-mono text-[12px] ${
                          isSelected ? 'text-[#2563EB]' : 'text-[#475569]'
                        }`}
                      >
                        {model.sku}
                      </span>
                      <span className="font-mono text-[12px] text-[#0F172A] tabular-nums">
                        ${unitCost.toFixed(2)}
                      </span>
                    </div>
                    <p className="text-[14px] font-semibold text-[#0F172A] truncate">
                      {model.name}
                    </p>
                    <span className="text-[12px] text-[#475569]">{model.category}</span>
                  </div>
                </button>
              );
            })}
            {filteredModels.length === 0 && (
              <p className="p-4 text-center text-[13px] text-[#475569]">
                No shoe models match filter.
              </p>
            )}
          </div>
        </section>

        {/* Right Panel: Model Details & BOM Table */}
        <section
          aria-label="Model Details and Bill of Materials"
          className="flex-1 min-w-0 bg-white border border-[#E2E8F0] rounded-md flex flex-col justify-between overflow-hidden"
        >
          <div className="flex flex-col">
            {/* Model Summary Header */}
            <div className="p-5 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <SmartImage
                  src={activeModel.image}
                  alt={activeModel.name}
                  className="w-16 h-16 rounded-md object-cover border border-[#E2E8F0] shrink-0"
                />
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2.5">
                    <h2 className="text-[20px] leading-7 font-semibold text-[#0F172A]">
                      {activeModel.name}
                    </h2>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#DBE1FF] text-[#182D63] text-[11px] font-semibold">
                      {activeModel.category}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 font-mono text-[12px] text-[#475569]">
                    <span>SKU: {activeModel.sku}</span>
                    <span>{activeModel.bomRev}</span>
                    <span>{activeModel.bom.length} Components / Pair</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-6">
                <div className="flex flex-col items-end">
                  <span className="text-[11px] font-semibold text-[#475569] uppercase tracking-wider">
                    Wholesale Price
                  </span>
                  <span className="text-[20px] leading-7 font-semibold text-[#0F172A] tabular-nums">
                    ${activeModel.wholesalePrice.toFixed(2)}
                  </span>
                </div>
                <div className="flex flex-col items-end">
                  <span className="text-[11px] font-semibold text-[#475569] uppercase tracking-wider">
                    Gross Margin
                  </span>
                  <span className="font-mono text-[14px] font-semibold text-[#065F46] tabular-nums">
                    {grossMarginPct.toFixed(1)}%
                  </span>
                </div>
              </div>
            </div>

            {/* BOM Table */}
            <div className="w-full overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
                    <th className="px-3 py-2.5 text-[11px] font-semibold text-[#475569]">
                      Material Name
                    </th>
                    <th className="px-3 py-2.5 text-[11px] font-semibold text-[#475569]">
                      Category
                    </th>
                    <th className="px-3 py-2.5 text-[11px] font-semibold text-[#475569]">
                      Unit
                    </th>
                    <th className="px-3 py-2.5 text-[11px] font-semibold text-[#475569] text-right">
                      Qty / Pair
                    </th>
                    <th className="px-3 py-2.5 text-[11px] font-semibold text-[#475569] text-right">
                      Unit Cost
                    </th>
                    <th className="px-3 py-2.5 text-[11px] font-semibold text-[#475569] text-right">
                      Cost / Pair
                    </th>
                    <th className="px-3 py-2.5 w-10">
                      <span className="sr-only">Remove</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {activeModel.bom.map((item) => (
                    <tr key={item.id} className="hover:bg-[#F8FAFC] transition-colors">
                      <td className="px-3 py-3 text-[14px] font-semibold text-[#0F172A]">
                        {item.materialName}
                      </td>
                      <td className="px-3 py-3">
                        <span className="inline-flex items-center px-2 py-0.5 rounded bg-[#F1F5F9] text-[#475569] text-[11px] font-semibold">
                          {item.category}
                        </span>
                      </td>
                      <td className="px-3 py-3 font-mono text-[12px] text-[#475569]">
                        {item.unit}
                      </td>
                      <td className="px-3 py-3 font-mono text-[13px] text-[#0F172A] text-right tabular-nums">
                        {item.qtyPerPair.toFixed(2)}
                      </td>
                      <td className="px-3 py-3 font-mono text-[13px] text-[#475569] text-right tabular-nums">
                        ${item.unitCost.toFixed(2)}
                      </td>
                      <td className="px-3 py-3 font-mono text-[13px] text-[#0F172A] text-right tabular-nums">
                        ${(item.qtyPerPair * item.unitCost).toFixed(2)}
                      </td>
                      <td className="px-3 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => removeBomItem(activeModel.sku, item.id)}
                          aria-label={`Remove ${item.materialName}`}
                          className="p-1 rounded text-[#64748B] hover:text-[#DC2626] hover:bg-[#FEE2E2] transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* BOM Footer */}
          <footer className="px-5 py-4 bg-[#F8FAFC] border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-baseline gap-3">
              <span className="text-[12px] font-semibold text-[#475569] uppercase tracking-wider">
                Total Manufacturing Cost per Pair
              </span>
              <span className="text-[24px] leading-8 font-semibold text-[#0F172A] tabular-nums">
                ${activeTotalCost.toFixed(2)}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-[#2563EB] text-white hover:bg-[#004AC6] text-[14px] font-semibold transition-colors whitespace-nowrap"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Add Material to BOM</span>
            </button>
          </footer>
        </section>
      </div>

      {/* Add Material to BOM Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="w-full max-w-md bg-white border border-[#E2E8F0] rounded-md shadow-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between bg-[#F8FAFC]">
              <h2 className="text-[16px] font-semibold text-[#0F172A]">
                Add Material to {activeModel.sku}
              </h2>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="text-[#64748B] hover:text-[#0F172A]"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddBomSubmit} className="p-5 flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[12px] font-semibold text-[#0F172A]">
                  Material Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Reflective Heel Tab"
                  value={matName}
                  onChange={(e) => setMatName(e.target.value)}
                  className="w-full py-2 px-3 rounded border border-[#E2E8F0] bg-[#F8FAFC] text-[14px]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[12px] font-semibold text-[#0F172A]">
                    Category
                  </label>
                  <select
                    value={matCategory}
                    onChange={(e) => setMatCategory(e.target.value)}
                    className="w-full py-2 px-3 rounded border border-[#E2E8F0] bg-[#F8FAFC] text-[13px]"
                  >
                    <option>Upper Leather</option>
                    <option>Outsole</option>
                    <option>Insole</option>
                    <option>Laces</option>
                    <option>Glue</option>
                    <option>Box</option>
                    <option>Hardware</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[12px] font-semibold text-[#0F172A]">
                    Unit
                  </label>
                  <select
                    value={matUnit}
                    onChange={(e) => setMatUnit(e.target.value)}
                    className="w-full py-2 px-3 rounded border border-[#E2E8F0] bg-[#F8FAFC] text-[13px]"
                  >
                    <option value="sq.ft">sq.ft</option>
                    <option value="pair">pair</option>
                    <option value="pcs">pcs</option>
                    <option value="gram">gram</option>
                    <option value="set">set</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[12px] font-semibold text-[#0F172A]">
                    Qty / Pair
                  </label>
                  <input
                    type="number"
                    step="0.05"
                    min="0.01"
                    required
                    value={matQty}
                    onChange={(e) => setMatQty(Number(e.target.value))}
                    className="w-full py-2 px-3 rounded border border-[#E2E8F0] bg-[#F8FAFC] font-mono text-[14px]"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[12px] font-semibold text-[#0F172A]">
                    Unit Cost ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={matUnitCost}
                    onChange={(e) => setMatUnitCost(Number(e.target.value))}
                    className="w-full py-2 px-3 rounded border border-[#E2E8F0] bg-[#F8FAFC] font-mono text-[14px]"
                  />
                </div>
              </div>
              <div className="pt-2 flex items-center justify-end gap-3 border-t border-[#E2E8F0]">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded border border-[#E2E8F0] text-[13px] font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-[#2563EB] text-white text-[13px] font-semibold hover:bg-[#004AC6]"
                >
                  Add Material
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
