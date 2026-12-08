'use client';

import React, { useState, useMemo } from 'react';
import { QrCode, ScanBarcode, ChevronDown, ChevronRight, Printer, X } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { SmartImage } from '@/components/SmartImage';
import { useErp } from '@/lib/erp-store';

export default function FinishedGoodsPage() {
  const { finishedGoods, globalSearch, showToast } = useErp();

  const [skuSearch, setSkuSearch] = useState('');
  const [rackFilter, setRackFilter] = useState('all');
  const [expandedSkus, setExpandedSkus] = useState<Record<string, boolean>>({
    'SF-RUN-204': true,
  });
  const [isBarcodeModalOpen, setIsBarcodeModalOpen] = useState(false);

  const filteredItems = useMemo(() => {
    const q = (skuSearch || globalSearch).trim().toLowerCase();
    return finishedGoods.filter((item) => {
      const matchRack = rackFilter === 'all' || item.rackGroup === rackFilter;
      const matchQuery =
        !q ||
        item.sku.toLowerCase().includes(q) ||
        item.modelName.toLowerCase().includes(q) ||
        item.colorway.toLowerCase().includes(q) ||
        item.ean13.includes(q);
      return matchRack && matchQuery;
    });
  }, [finishedGoods, skuSearch, globalSearch, rackFilter]);

  const totals = useMemo(() => {
    return filteredItems.reduce(
      (acc, item) => {
        const pairs = Object.values(item.sizes).reduce((a, b) => a + b, 0);
        return { cartons: acc.cartons + item.cartons, pairs: acc.pairs + pairs };
      },
      { cartons: 0, pairs: 0 }
    );
  }, [filteredItems]);

  const toggleExpand = (sku: string) => {
    setExpandedSkus((prev) => ({ ...prev, [sku]: !prev[sku] }));
  };

  const handlePrintLabels = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
    showToast('Sent carton & box barcode batch to thermal label printer');
  };

  return (
    <AppShell>
      {/* Page Header */}
      <div className="no-print flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <h1 className="text-[24px] leading-8 font-semibold text-[#0F172A] tracking-tight">
            Finished Goods Inventory &amp; Barcode Labels
          </h1>
          <p className="text-[12px] leading-4 text-[#475569]">
            Cartonized stock ready for B2B wholesale dispatch • Warehouse Bay 02
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsBarcodeModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded bg-[#2563EB] text-white hover:bg-[#004AC6] text-[14px] font-semibold transition-colors shrink-0 whitespace-nowrap"
        >
          <QrCode className="w-4 h-4" aria-hidden="true" />
          <span>Print Carton &amp; Box Barcodes</span>
        </button>
      </div>

      {/* Top Controls Bar */}
      <section
        aria-label="Inventory Controls"
        className="no-print bg-white border border-[#E2E8F0] rounded-md px-4 py-3 flex flex-wrap items-center justify-between gap-4"
      >
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="relative w-full max-w-xs">
            <ScanBarcode
              className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={skuSearch}
              onChange={(e) => setSkuSearch(e.target.value)}
              aria-label="Search by SKU or Barcode"
              placeholder="Search by SKU or Barcode..."
              className="w-full pl-9 pr-3 py-1.5 rounded bg-[#F8FAFC] border border-[#E2E8F0] text-[12px] text-[#0F172A] placeholder:text-[#64748B] focus:outline-none focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
            />
          </div>

          <div className="flex items-center gap-2">
            <label
              htmlFor="rack-filter"
              className="text-[11px] font-semibold text-[#475569] whitespace-nowrap"
            >
              Rack / Bin
            </label>
            <select
              id="rack-filter"
              value={rackFilter}
              onChange={(e) => setRackFilter(e.target.value)}
              className="py-1.5 pl-3 pr-8 rounded border border-[#E2E8F0] bg-[#F8FAFC] text-[12px] text-[#0F172A] focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
            >
              <option value="all">All Racks &amp; Bins</option>
              <option value="Rack A">Rack A (Athletic)</option>
              <option value="Rack B">Rack B (Boots)</option>
              <option value="Rack C">Rack C (Casual)</option>
              <option value="Rack D">Rack D (Outdoor)</option>
            </select>
          </div>
        </div>

        <span className="font-mono text-[12px] text-[#475569] tabular-nums">
          {totals.cartons.toLocaleString()} Cartons • {totals.pairs.toLocaleString()} Pairs Available
        </span>
      </section>

      {/* Expandable Inventory Table */}
      <section
        aria-label="Finished Goods Inventory Table"
        className="no-print bg-white border border-[#E2E8F0] rounded-md overflow-hidden"
      >
        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-max text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
                <th className="w-10 px-3 py-3">
                  <span className="sr-only">Expand</span>
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold text-[#475569]">
                  Model SKU
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold text-[#475569]">
                  Model Name
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold text-[#475569]">
                  Colorway
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold text-[#475569]">
                  Rack / Bin
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold text-[#475569] text-right">
                  Total Cartons
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold text-[#475569] text-right">
                  Total Pairs Available
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold text-[#475569] text-right">
                  Wholesale Price
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filteredItems.map((item) => {
                const isExpanded = !!expandedSkus[item.sku];
                const totalPairs = Object.values(item.sizes).reduce((a, b) => a + b, 0);
                const sizeEntries = [
                  ['EU 39', item.sizes.eu39],
                  ['EU 40', item.sizes.eu40],
                  ['EU 41', item.sizes.eu41],
                  ['EU 42', item.sizes.eu42],
                  ['EU 43', item.sizes.eu43],
                  ['EU 44', item.sizes.eu44],
                  ['EU 45', item.sizes.eu45],
                ] as const;

                return (
                  <React.Fragment key={item.sku}>
                    <tr
                      onClick={() => toggleExpand(item.sku)}
                      className="bg-white hover:bg-[#F8FAFC] cursor-pointer transition-colors"
                    >
                      <td className="px-3 py-3 text-center">
                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          aria-label={`Toggle size breakdown for ${item.modelName}`}
                          className="w-6 h-6 rounded hover:bg-[#F1F5F9] inline-flex items-center justify-center text-[#475569]"
                        >
                          {isExpanded ? (
                            <ChevronDown className="w-4 h-4" />
                          ) : (
                            <ChevronRight className="w-4 h-4" />
                          )}
                        </button>
                      </td>
                      <td className="px-4 py-3 font-mono text-[12px] text-[#2563EB] tabular-nums">
                        {item.sku}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <SmartImage
                            src={item.image}
                            alt={item.modelName}
                            className="w-8 h-8 rounded object-cover border border-[#E2E8F0] shrink-0"
                          />
                          <span className="text-[14px] font-semibold text-[#0F172A]">
                            {item.modelName}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-[12px] text-[#0F172A]">
                        {item.colorway}
                      </td>
                      <td className="px-4 py-3 font-mono text-[12px] text-[#475569]">
                        {item.rackBin}
                      </td>
                      <td className="px-4 py-3 font-mono text-[12px] text-[#0F172A] text-right tabular-nums">
                        {item.cartons}
                      </td>
                      <td className="px-4 py-3 font-mono text-[12px] text-[#0F172A] text-right tabular-nums">
                        {totalPairs.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 font-mono text-[12px] text-[#0F172A] text-right tabular-nums">
                        ${item.wholesalePrice.toFixed(2)}
                      </td>
                    </tr>

                    {isExpanded && (
                      <tr className="bg-[#F8FAFC]">
                        <td colSpan={8} className="px-6 py-3">
                          <div className="bg-white border border-[#E2E8F0] rounded p-3 flex flex-col gap-2">
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-semibold text-[#475569] uppercase tracking-wider">
                                Size Breakdown (EU 39–45 Pairs Available)
                              </span>
                              <span className="font-mono text-[12px] text-[#475569] tabular-nums">
                                EAN-13: {item.ean13}
                              </span>
                            </div>
                            <div className="grid grid-cols-4 sm:grid-cols-7 gap-2 text-center">
                              {sizeEntries.map(([label, qty]) => (
                                <div
                                  key={label}
                                  className="p-2 rounded bg-[#F8FAFC] border border-[#E2E8F0]"
                                >
                                  <span className="block text-[11px] font-semibold text-[#475569]">
                                    {label}
                                  </span>
                                  <span className="font-mono text-[13px] font-medium text-[#0F172A] tabular-nums">
                                    {qty}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Printable Barcode Labels Preview Modal */}
      {isBarcodeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="w-full max-w-2xl bg-white border border-[#E2E8F0] rounded-md shadow-xl overflow-hidden">
            <div className="no-print px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between bg-[#F8FAFC]">
              <div>
                <h2 className="text-[16px] font-semibold text-[#0F172A]">
                  Carton &amp; Shoebox Barcode Label Sheet
                </h2>
                <p className="text-[12px] text-[#475569]">
                  4×6 thermal label layout ready for Warehouse Bay 02
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsBarcodeModalOpen(false)}
                className="text-[#64748B] hover:text-[#0F172A]"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[65vh] overflow-y-auto bg-[#F8FAFC]">
              {filteredItems.map((item) => (
                <div
                  key={item.sku}
                  className="bg-white border-2 border-[#0F172A] rounded p-4 flex flex-col gap-2"
                >
                  <div className="flex items-start justify-between border-b border-[#E2E8F0] pb-2">
                    <div>
                      <p className="font-mono text-[13px] font-bold text-[#0F172A]">
                        {item.sku}
                      </p>
                      <p className="text-[13px] font-semibold text-[#0F172A]">
                        {item.modelName}
                      </p>
                      <p className="text-[11px] text-[#475569]">
                        {item.colorway} • {item.rackBin}
                      </p>
                    </div>
                    <QrCode className="w-9 h-9 text-[#0F172A]" aria-hidden="true" />
                  </div>
                  <div className="flex items-center justify-between font-mono text-[11px] text-[#0F172A]">
                    <span>CARTON: 12 PRS</span>
                    <span>ASSORT: EU 39-45</span>
                  </div>
                  {/* Pure CSS barcode bars */}
                  <div className="pt-1 flex flex-col items-center">
                    <div className="w-full h-10 flex items-stretch justify-center gap-[2px]">
                      {item.ean13.split('').map((digit, i) => (
                        <React.Fragment key={i}>
                          <span
                            className="bg-[#0F172A]"
                            style={{ width: `${(Number(digit) % 3) + 1}px` }}
                          />
                          <span
                            className="bg-white"
                            style={{ width: `${((Number(digit) + i) % 2) + 1}px` }}
                          />
                          <span
                            className="bg-[#0F172A]"
                            style={{ width: `${((Number(digit) + 1) % 3) + 1}px` }}
                          />
                        </React.Fragment>
                      ))}
                    </div>
                    <span className="font-mono text-[11px] tracking-widest text-[#0F172A] mt-1">
                      {item.ean13}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="no-print px-5 py-3.5 border-t border-[#E2E8F0] bg-white flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsBarcodeModalOpen(false)}
                className="px-4 py-2 rounded border border-[#E2E8F0] text-[13px] font-semibold"
              >
                Close
              </button>
              <button
                type="button"
                onClick={handlePrintLabels}
                className="inline-flex items-center gap-2 px-4 py-2 rounded bg-[#2563EB] text-white text-[13px] font-semibold hover:bg-[#004AC6]"
              >
                <Printer className="w-4 h-4" />
                <span>Print Label Batch</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
