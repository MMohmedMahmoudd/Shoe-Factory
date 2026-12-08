'use client';

import React, { useState, useMemo } from 'react';
import { Plus, X, ArrowUp, ArrowDown } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useErp } from '@/lib/erp-store';
import { RawMaterial } from '@/lib/erp-data';

const CATEGORIES = [
  'All',
  'Leather & Synthetics',
  'Soles & Heels',
  'Adhesives & Chemicals',
  'Accessories & Packaging',
] as const;

export default function RawMaterialsPage() {
  const { rawMaterials, globalSearch, receiveRawMaterialStock } = useErp();

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedSupplier, setSelectedSupplier] = useState<string>('All');
  const [lowStockOnly, setLowStockOnly] = useState<boolean>(false);
  const [selectedCode, setSelectedCode] = useState<string>('RM-LTH-104');
  const [drawerOpen, setDrawerOpen] = useState<boolean>(true);
  const [isPoModalOpen, setIsPoModalOpen] = useState<boolean>(false);

  // Receive PO Modal State
  const [poMaterialCode, setPoMaterialCode] = useState('RM-LTH-104');
  const [poQty, setPoQty] = useState(500);
  const [poNumber, setPoNumber] = useState('PO-8845');
  const [poPrice, setPoPrice] = useState(4.5);

  const getStatus = (mat: RawMaterial) => {
    if (mat.currentStock <= mat.reorderLevel * 0.5) return 'Critical';
    if (mat.currentStock < mat.reorderLevel) return 'Low';
    return 'In Stock';
  };

  const filteredMaterials = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    return rawMaterials.filter((mat) => {
      const status = getStatus(mat);
      const matchCat =
        selectedCategory === 'All' || mat.category === selectedCategory;
      const matchSup =
        selectedSupplier === 'All' || mat.supplier === selectedSupplier;
      const matchLow = !lowStockOnly || status !== 'In Stock';
      const matchSearch =
        !q ||
        mat.code.toLowerCase().includes(q) ||
        mat.name.toLowerCase().includes(q) ||
        mat.supplier.toLowerCase().includes(q);
      return matchCat && matchSup && matchLow && matchSearch;
    });
  }, [rawMaterials, selectedCategory, selectedSupplier, lowStockOnly, globalSearch]);

  const activeMaterial = useMemo(
    () => rawMaterials.find((m) => m.code === selectedCode) || rawMaterials[0],
    [rawMaterials, selectedCode]
  );

  const openPoModalFor = (mat: RawMaterial) => {
    setPoMaterialCode(mat.code);
    setPoQty(mat.reorderLevel);
    setPoPrice(mat.lastPrice);
    setPoNumber(`PO-${Math.floor(8850 + Math.random() * 140)}`);
    setIsPoModalOpen(true);
  };

  const handleReceivePoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    receiveRawMaterialStock(poMaterialCode, Number(poQty) || 100, poNumber, Number(poPrice));
    setIsPoModalOpen(false);
  };

  return (
    <AppShell>
      {/* Page Title & Top Filter Bar */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-0.5">
            <h1 className="text-[24px] leading-8 font-semibold text-[#0F172A] tracking-tight">
              Raw Materials &amp; Supplier Inventory
            </h1>
            <p className="text-[12px] leading-4 text-[#475569]">
              Warehouse A &amp; B stock levels, reorder thresholds, and supplier purchase orders
            </p>
          </div>

          <button
            type="button"
            onClick={() => openPoModalFor(activeMaterial)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-[#2563EB] text-white hover:bg-[#004AC6] text-[14px] font-semibold transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Receive Stock (PO)</span>
          </button>
        </div>

        {/* Top Filter Bar Card */}
        <div className="bg-white border border-[#E2E8F0] rounded-md p-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Material categories">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded text-[11px] font-semibold transition-colors whitespace-nowrap ${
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

          <div className="flex items-center gap-4 shrink-0">
            <div className="flex items-center gap-2">
              <label
                htmlFor="supplier-filter"
                className="text-[11px] font-semibold text-[#475569]"
              >
                Supplier
              </label>
              <select
                id="supplier-filter"
                value={selectedSupplier}
                onChange={(e) => setSelectedSupplier(e.target.value)}
                className="py-1.5 pl-3 pr-8 rounded bg-[#F8FAFC] border border-[#E2E8F0] text-[12px] text-[#0F172A] focus:outline-none focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
              >
                <option value="All">All Suppliers</option>
                <option value="Tuscany Tannery">Tuscany Tannery</option>
                <option value="Vibram Industrial">Vibram Industrial</option>
                <option value="ChemBond Corp">ChemBond Corp</option>
                <option value="Apex Trim Ltd.">Apex Trim Ltd.</option>
              </select>
            </div>

            <label className="inline-flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={lowStockOnly}
                onChange={(e) => setLowStockOnly(e.target.checked)}
                className="rounded border-[#E2E8F0] text-[#2563EB] focus:ring-[#2563EB]"
              />
              <span className="text-[11px] font-semibold text-[#0F172A] whitespace-nowrap">
                Low Stock Only
              </span>
            </label>
          </div>
        </div>
      </div>

      {/* Split View: Data Table (left) + Slide-over Drawer (right) */}
      <div className="flex-1 flex flex-col lg:flex-row gap-4 items-start">
        <div className="flex-1 min-w-0 w-full bg-white border border-[#E2E8F0] rounded-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-max text-left border-collapse">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
                  <th className="px-3 py-2.5 text-[11px] font-semibold text-[#475569]">
                    Code
                  </th>
                  <th className="px-3 py-2.5 text-[11px] font-semibold text-[#475569]">
                    Material Name
                  </th>
                  <th className="px-3 py-2.5 text-[11px] font-semibold text-[#475569]">
                    Color / Variant
                  </th>
                  <th className="px-3 py-2.5 text-[11px] font-semibold text-[#475569]">
                    Supplier
                  </th>
                  <th className="px-3 py-2.5 text-[11px] font-semibold text-[#475569] text-right">
                    Current Stock
                  </th>
                  <th className="px-3 py-2.5 text-[11px] font-semibold text-[#475569] text-right">
                    Reorder Level
                  </th>
                  <th className="px-3 py-2.5 text-[11px] font-semibold text-[#475569]">
                    Status
                  </th>
                  <th className="px-3 py-2.5 text-[11px] font-semibold text-[#475569] text-right">
                    Last Price
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {filteredMaterials.map((mat) => {
                  const status = getStatus(mat);
                  const isSelected = mat.code === activeMaterial.code && drawerOpen;
                  return (
                    <tr
                      key={mat.code}
                      onClick={() => {
                        setSelectedCode(mat.code);
                        setDrawerOpen(true);
                      }}
                      className={`cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-[#F8FAFC]'
                          : 'hover:bg-[#F8FAFC]'
                      }`}
                    >
                      <td
                        className={`px-3 py-3 font-mono text-[12px] ${
                          isSelected ? 'text-[#2563EB] font-semibold' : 'text-[#0F172A]'
                        }`}
                      >
                        {mat.code}
                      </td>
                      <td className="px-3 py-3 text-[14px] font-semibold text-[#0F172A]">
                        {mat.name}
                      </td>
                      <td className="px-3 py-3 text-[12px] text-[#475569]">
                        {mat.variant}
                      </td>
                      <td className="px-3 py-3 text-[12px] text-[#0F172A]">
                        {mat.supplier}
                      </td>
                      <td
                        className={`px-3 py-3 font-mono text-[12px] text-right tabular-nums ${
                          status === 'Critical'
                            ? 'text-[#DC2626] font-semibold'
                            : status === 'Low'
                            ? 'text-[#78350F] font-semibold'
                            : 'text-[#0F172A]'
                        }`}
                      >
                        {mat.currentStock.toLocaleString()} {mat.unit}
                      </td>
                      <td className="px-3 py-3 font-mono text-[12px] text-[#475569] text-right tabular-nums">
                        {mat.reorderLevel.toLocaleString()} {mat.unit}
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                            status === 'Critical'
                              ? 'bg-[#FEE2E2] text-[#7F1D1D]'
                              : status === 'Low'
                              ? 'bg-[#FEF3C7] text-[#78350F]'
                              : 'bg-[#D1FAE5] text-[#065F46]'
                          }`}
                        >
                          {status}
                        </span>
                      </td>
                      <td className="px-3 py-3 font-mono text-[12px] text-[#0F172A] text-right tabular-nums">
                        ${mat.lastPrice.toFixed(2)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Slide-over Drawer (384px): Stock Movement & Purchase Log */}
        {drawerOpen && activeMaterial && (
          <aside
            aria-label="Stock Movement and Purchase Log"
            className="w-full lg:w-96 shrink-0 bg-white border border-[#E2E8F0] rounded-md flex flex-col overflow-hidden"
          >
            <header className="px-4 py-3.5 border-b border-[#E2E8F0] flex items-start justify-between gap-3 bg-[#F8FAFC]">
              <div className="flex flex-col gap-0.5 min-w-0">
                <h2 className="text-[16px] font-semibold text-[#0F172A]">
                  Stock Movement &amp; Purchase Log
                </h2>
                <p className="font-mono text-[12px] text-[#2563EB] truncate">
                  {activeMaterial.code} • {activeMaterial.name}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close drawer"
                className="w-7 h-7 rounded flex items-center justify-center text-[#475569] hover:bg-[#E2E8F0]"
              >
                <X className="w-4 h-4" />
              </button>
            </header>

            <div className="divide-y divide-[#E2E8F0]">
              {activeMaterial.movements.map((mov) => {
                const isReq = mov.type === 'requisition';
                return (
                  <div key={mov.id} className="p-4 flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                          isReq ? 'text-[#DC2626]' : 'text-[#065F46]'
                        }`}
                      >
                        {isReq ? (
                          <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                        {isReq ? 'Floor Requisition' : 'Supplier Delivery'}
                      </span>
                      <span className="font-mono text-[12px] text-[#475569] tabular-nums">
                        {mov.timestamp}
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-[14px] font-semibold text-[#0F172A]">
                        {mov.party}
                      </p>
                      <span
                        className={`font-mono text-[13px] font-semibold tabular-nums ${
                          isReq ? 'text-[#DC2626]' : 'text-[#065F46]'
                        }`}
                      >
                        {mov.deltaText}
                      </span>
                    </div>
                    <p className="text-[12px] text-[#475569]">{mov.reference}</p>
                  </div>
                );
              })}
            </div>

            <footer className="p-4 bg-[#F8FAFC] border-t border-[#E2E8F0] flex items-center justify-between gap-3">
              <span className="text-[12px] text-[#475569] tabular-nums">
                Reorder: {activeMaterial.reorderLevel} {activeMaterial.unit}
              </span>
              <button
                type="button"
                onClick={() => openPoModalFor(activeMaterial)}
                className="px-3 py-1.5 rounded bg-[#2563EB] text-white text-[12px] font-semibold hover:bg-[#004AC6] transition-colors whitespace-nowrap"
              >
                Create Reorder PO
              </button>
            </footer>
          </aside>
        )}
      </div>

      {/* Receive Stock (PO) Modal */}
      {isPoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="w-full max-w-md bg-white border border-[#E2E8F0] rounded-md shadow-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between bg-[#F8FAFC]">
              <h2 className="text-[16px] font-semibold text-[#0F172A]">
                Receive Stock Purchase Order
              </h2>
              <button
                type="button"
                onClick={() => setIsPoModalOpen(false)}
                className="text-[#64748B] hover:text-[#0F172A]"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleReceivePoSubmit} className="p-5 flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[12px] font-semibold text-[#0F172A]">
                  Raw Material
                </label>
                <select
                  value={poMaterialCode}
                  onChange={(e) => {
                    const m = rawMaterials.find((x) => x.code === e.target.value);
                    setPoMaterialCode(e.target.value);
                    if (m) setPoPrice(m.lastPrice);
                  }}
                  className="w-full py-2 px-3 rounded border border-[#E2E8F0] bg-[#F8FAFC] text-[13px]"
                >
                  {rawMaterials.map((m) => (
                    <option key={m.code} value={m.code}>
                      {m.code} — {m.name} ({m.variant})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[12px] font-semibold text-[#0F172A]">
                    PO Number
                  </label>
                  <input
                    type="text"
                    required
                    value={poNumber}
                    onChange={(e) => setPoNumber(e.target.value)}
                    className="w-full py-2 px-3 rounded border border-[#E2E8F0] bg-[#F8FAFC] font-mono text-[13px]"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[12px] font-semibold text-[#0F172A]">
                    Quantity
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={poQty}
                    onChange={(e) => setPoQty(Number(e.target.value))}
                    className="w-full py-2 px-3 rounded border border-[#E2E8F0] bg-[#F8FAFC] font-mono text-[13px]"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[12px] font-semibold text-[#0F172A]">
                    Unit Price ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min={0.01}
                    required
                    value={poPrice}
                    onChange={(e) => setPoPrice(Number(e.target.value))}
                    className="w-full py-2 px-3 rounded border border-[#E2E8F0] bg-[#F8FAFC] font-mono text-[13px]"
                  />
                </div>
              </div>
              <div className="pt-2 flex items-center justify-end gap-3 border-t border-[#E2E8F0]">
                <button
                  type="button"
                  onClick={() => setIsPoModalOpen(false)}
                  className="px-4 py-2 rounded border border-[#E2E8F0] text-[13px] font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-[#2563EB] text-white text-[13px] font-semibold hover:bg-[#004AC6]"
                >
                  Confirm Delivery
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
