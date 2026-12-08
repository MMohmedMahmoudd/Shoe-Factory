'use client';

import React, { useState, useMemo } from 'react';
import { Download } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useErp } from '@/lib/erp-store';

const DEPARTMENTS = ['all', 'Cutting', 'Stitching', 'Lasting', 'Finishing'] as const;

export default function WorkersPayrollPage() {
  const { workersPayroll, updateWorkerDailyPairs, globalSearch, showToast } = useErp();
  const [selectedDept, setSelectedDept] = useState<string>('all');

  const filteredWorkers = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    return workersPayroll.filter((w) => {
      const matchDept = selectedDept === 'all' || w.department === selectedDept;
      const matchSearch =
        !q ||
        w.id.toLowerCase().includes(q) ||
        w.name.toLowerCase().includes(q) ||
        w.department.toLowerCase().includes(q);
      return matchDept && matchSearch;
    });
  }, [workersPayroll, selectedDept, globalSearch]);

  const totals = useMemo(() => {
    const pairs = filteredWorkers.reduce((s, w) => s + w.dailyPairs, 0);
    const avgRate =
      filteredWorkers.length > 0
        ? filteredWorkers.reduce((s, w) => s + w.ratePerPair, 0) /
          filteredWorkers.length
        : 0;
    const deductions = filteredWorkers.reduce((s, w) => s + w.defectDeductions, 0);
    const earned = filteredWorkers.reduce(
      (s, w) => s + Math.max(0, w.dailyPairs * w.ratePerPair - w.defectDeductions),
      0
    );
    return { pairs, avgRate, deductions, earned };
  }, [filteredWorkers]);

  const deptBadgeClass = (dept: string) => {
    switch (dept) {
      case 'Cutting':
        return 'bg-[#F1F5F9] text-[#0F172A]';
      case 'Stitching':
        return 'bg-[#DBE1FF] text-[#182D63]';
      case 'Lasting':
        return 'bg-[#FEF3C7] text-[#78350F]';
      case 'Finishing':
        return 'bg-[#D1FAE5] text-[#065F46]';
      default:
        return 'bg-[#F1F5F9] text-[#0F172A]';
    }
  };

  const handleExportCsv = () => {
    const rows = [
      [
        'Worker ID',
        'Worker Name',
        'Department',
        'Daily Pairs Completed',
        'Rate per Pair',
        'Defect Deductions',
        'Total Earned Today',
      ],
      ...filteredWorkers.map((w) => {
        const earned = Math.max(0, w.dailyPairs * w.ratePerPair - w.defectDeductions);
        return [
          w.id,
          w.name,
          w.department,
          String(w.dailyPairs),
          w.ratePerPair.toFixed(2),
          (-w.defectDeductions).toFixed(2),
          earned.toFixed(2),
        ];
      }),
    ];
    const csv = rows.map((r) => r.map((v) => `"${v}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'SoleFlow_ShiftA_PieceRate_Payroll.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Downloaded SoleFlow_ShiftA_PieceRate_Payroll.csv');
  };

  return (
    <AppShell>
      {/* Page Title & Export CTA */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <h1 className="text-[24px] leading-8 font-semibold text-[#0F172A] tracking-tight">
            Floor Workers &amp; Piece-Rate Payroll
          </h1>
          <p className="text-[12px] leading-4 text-[#475569]">
            Daily workstation output, piece rates, and QC defect deductions • Shift A
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 px-4 py-2 rounded bg-[#2563EB] text-white hover:bg-[#004AC6] text-[14px] font-semibold transition-colors shrink-0 whitespace-nowrap"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          <span>Export Payroll CSV</span>
        </button>
      </div>

      {/* Department Filter Bar */}
      <section
        aria-label="Department Filter"
        className="bg-white border border-[#E2E8F0] rounded-md px-4 py-3 flex flex-wrap items-center justify-between gap-4"
      >
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by department">
          {DEPARTMENTS.map((dept) => {
            const active = selectedDept === dept;
            return (
              <button
                key={dept}
                type="button"
                onClick={() => setSelectedDept(dept)}
                className={`px-3 py-1 rounded text-[12px] font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#2563EB] text-white'
                    : 'text-[#475569] hover:bg-[#F1F5F9]'
                }`}
              >
                {dept === 'all' ? 'All Departments' : dept}
              </button>
            );
          })}
        </div>
        <span className="font-mono text-[12px] text-[#475569] tabular-nums">
          {filteredWorkers.length} Active Operators • ${totals.earned.toFixed(2)} Shift Total
        </span>
      </section>

      {/* Piece-Rate Payroll Data Table */}
      <section
        aria-label="Worker Piece-Rate Table"
        className="bg-white border border-[#E2E8F0] rounded-md overflow-hidden"
      >
        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-max text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
                <th className="px-4 py-3 text-[11px] font-semibold text-[#475569]">
                  Worker ID
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold text-[#475569]">
                  Worker Name
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold text-[#475569]">
                  Department
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold text-[#475569] text-right">
                  Daily Pairs Completed
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold text-[#475569] text-right">
                  Rate per Pair
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold text-[#475569] text-right">
                  Defect Deductions
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold text-[#475569] text-right">
                  Total Earned Today
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filteredWorkers.map((w) => {
                const earned = Math.max(0, w.dailyPairs * w.ratePerPair - w.defectDeductions);
                return (
                  <tr key={w.id} className="hover:bg-[#F8FAFC] transition-colors">
                    <td className="px-4 py-3.5 font-mono text-[12px] text-[#2563EB] tabular-nums">
                      {w.id}
                    </td>
                    <td className="px-4 py-3.5 text-[14px] font-semibold text-[#0F172A]">
                      {w.name}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${deptBadgeClass(
                          w.department
                        )}`}
                      >
                        {w.department}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <input
                        type="number"
                        min={0}
                        value={w.dailyPairs}
                        onChange={(e) =>
                          updateWorkerDailyPairs(w.id, Number(e.target.value))
                        }
                        aria-label={`Daily pairs completed by ${w.name}`}
                        className="w-20 text-right px-2 py-1 rounded border border-[#E2E8F0] bg-white font-mono text-[12px] text-[#0F172A] tabular-nums focus:outline-none focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
                      />
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-[12px] text-[#475569] tabular-nums">
                      ${w.ratePerPair.toFixed(2)}
                    </td>
                    <td
                      className={`px-4 py-3.5 text-right font-mono text-[12px] tabular-nums ${
                        w.defectDeductions > 0 ? 'text-[#DC2626]' : 'text-[#475569]'
                      }`}
                    >
                      {w.defectDeductions > 0
                        ? `-$${w.defectDeductions.toFixed(2)}`
                        : '$0.00'}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-[13px] font-semibold text-[#065F46] tabular-nums">
                      ${earned.toFixed(2)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="bg-[#F1F5F9] border-t border-[#E2E8F0]">
                <th
                  scope="row"
                  colSpan={3}
                  className="px-4 py-3 text-[12px] font-semibold text-[#0F172A]"
                >
                  Shift A Totals ({filteredWorkers.length} Shown)
                </th>
                <td className="px-4 py-3 text-right font-mono text-[13px] font-semibold text-[#0F172A] tabular-nums">
                  {totals.pairs.toLocaleString()}
                </td>
                <td className="px-4 py-3 text-right font-mono text-[12px] text-[#475569] tabular-nums">
                  Avg ${totals.avgRate.toFixed(2)}
                </td>
                <td className="px-4 py-3 text-right font-mono text-[13px] font-semibold text-[#7F1D1D] tabular-nums">
                  -${totals.deductions.toFixed(2)}
                </td>
                <td className="px-4 py-3 text-right font-mono text-[13px] font-semibold text-[#065F46] tabular-nums">
                  ${totals.earned.toFixed(2)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>
    </AppShell>
  );
}
