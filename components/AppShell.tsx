'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'motion/react';
import {
  Factory,
  LayoutDashboard,
  Shapes,
  Grid3X3,
  Boxes,
  Cog,
  ShieldCheck,
  PackageCheck,
  Truck,
  Users,
  Search,
  Plus,
  Bell,
  ChevronLeft,
  ChevronRight,
  X,
  AlertTriangle,
  Clock,
  CheckCircle2,
  Menu,
} from 'lucide-react';
import { useErp } from '@/lib/erp-store';
import { IMAGES } from '@/lib/erp-data';
import { SmartImage } from './SmartImage';

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
}

const OPERATIONS_NAV: NavItem[] = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/models', label: 'Models & BOM', icon: Shapes },
  { href: '/size-matrix', label: 'Size-Run Matrix', icon: Grid3X3 },
  { href: '/materials', label: 'Raw Materials', icon: Boxes },
  { href: '/production', label: 'Production Lines', icon: Cog },
];

const FULFILLMENT_NAV: NavItem[] = [
  { href: '/quality-control', label: 'Quality Control', icon: ShieldCheck },
  { href: '/finished-goods', label: 'Finished Goods', icon: PackageCheck },
  { href: '/wholesale-orders', label: 'Wholesale Orders', icon: Truck },
  { href: '/workers-payroll', label: 'Workers & Payroll', icon: Users },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    models,
    rawMaterials,
    kanbanBatches,
    wholesaleOrders,
    globalSearch,
    setGlobalSearch,
    sidebarCollapsed,
    setSidebarCollapsed,
    isNewBatchModalOpen,
    setIsNewBatchModalOpen,
    createProductionBatch,
    toastMessage,
  } = useErp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);

  // New Production Batch modal state
  const [batchSku, setBatchSku] = useState(models[0]?.sku || 'SF-RUN-204');
  const [batchColorway, setBatchColorway] = useState('Triple White');
  const [batchPairs, setBatchPairs] = useState(360);
  const [batchLine, setBatchLine] = useState<'Line A' | 'Line B' | 'Line C'>('Line A');
  const [batchPriority, setBatchPriority] = useState<'Urgent' | 'Normal'>('Normal');
  const [batchLead, setBatchLead] = useState('Elena R.');

  const lowStockMaterials = useMemo(
    () => rawMaterials.filter((m) => m.currentStock < m.reorderLevel),
    [rawMaterials]
  );

  const urgentBatchCount = useMemo(
    () => kanbanBatches.filter((b) => b.priority === 'Urgent').length,
    [kanbanBatches]
  );

  const activeAlertCount = lowStockMaterials.length + Math.min(2, urgentBatchCount);

  const quickSearchResults = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q) return [];
    const results: { label: string; sub: string; href: string }[] = [];

    models.forEach((m) => {
      if (m.name.toLowerCase().includes(q) || m.sku.toLowerCase().includes(q)) {
        results.push({ label: m.name, sub: `Model • ${m.sku}`, href: '/models' });
      }
    });
    kanbanBatches.forEach((b) => {
      if (
        b.id.toLowerCase().includes(q) ||
        b.sku.toLowerCase().includes(q) ||
        b.modelName.toLowerCase().includes(q)
      ) {
        results.push({
          label: `${b.id} — ${b.modelName}`,
          sub: `${b.pairs} pairs • ${b.line}`,
          href: '/production',
        });
      }
    });
    rawMaterials.forEach((rm) => {
      if (
        rm.code.toLowerCase().includes(q) ||
        rm.name.toLowerCase().includes(q) ||
        rm.supplier.toLowerCase().includes(q)
      ) {
        results.push({
          label: rm.name,
          sub: `${rm.code} • ${rm.supplier}`,
          href: '/materials',
        });
      }
    });
    wholesaleOrders.forEach((o) => {
      if (
        o.id.toLowerCase().includes(q) ||
        o.clientName.toLowerCase().includes(q)
      ) {
        results.push({
          label: `${o.id} — ${o.clientName}`,
          sub: o.hub,
          href: '/wholesale-orders',
        });
      }
    });

    return results.slice(0, 6);
  }, [globalSearch, models, kanbanBatches, rawMaterials, wholesaleOrders]);

  const handleCreateBatch = (e: React.FormEvent) => {
    e.preventDefault();
    createProductionBatch({
      sku: batchSku,
      colorway: batchColorway,
      pairs: Number(batchPairs) || 240,
      line: batchLine,
      priority: batchPriority,
      lead: batchLead,
    });
    setIsNewBatchModalOpen(false);
  };

  return (
    <div className="min-h-screen flex w-full bg-[#F8FAFC] text-[#0F172A]">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Persistent Left Collapsible Sidebar (240px, #0F172A) */}
      <aside
        id="app-sidebar"
        className={`no-print fixed lg:sticky top-0 left-0 z-50 h-screen shrink-0 bg-[#0F172A] text-[#F8FAFC] flex flex-col justify-between border-r border-[#1E293B] transition-all duration-150 ${
          sidebarCollapsed ? 'w-20' : 'w-60'
        } ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        <div className="flex flex-col min-h-0 overflow-y-auto">
          {/* Brand Header */}
          <div className="h-16 px-4 flex items-center justify-between border-b border-[#1E293B] shrink-0">
            <Link href="/" className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded bg-[#2563EB] text-white flex items-center justify-center shrink-0">
                <Factory className="w-4 h-4" aria-hidden="true" />
              </div>
              {!sidebarCollapsed && (
                <div className="flex items-baseline gap-1.5 min-w-0">
                  <span className="text-[20px] leading-7 font-semibold text-[#F8FAFC] tracking-tight whitespace-nowrap">
                    SoleFlow
                  </span>
                  <span className="font-mono text-xs text-[#94A3B8] whitespace-nowrap">
                    ERP
                  </span>
                </div>
              )}
            </Link>
            <button
              type="button"
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="hidden lg:flex w-7 h-7 rounded items-center justify-center text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#1E293B] transition-colors"
            >
              {sidebarCollapsed ? (
                <ChevronRight className="w-4 h-4" />
              ) : (
                <ChevronLeft className="w-4 h-4" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close menu"
              className="lg:hidden w-7 h-7 rounded flex items-center justify-center text-[#94A3B8] hover:text-[#F8FAFC]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Grouped Navigation Links */}
          <nav aria-label="Primary Factory Navigation" className="p-3 flex flex-col gap-5">
            <div className="flex flex-col gap-1">
              {!sidebarCollapsed && (
                <span className="px-3 py-1 text-[11px] font-semibold text-[#94A3B8] uppercase tracking-wider">
                  Operations
                </span>
              )}
              {OPERATIONS_NAV.map((item) => {
                const isActive = pathname === item.href;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    title={sidebarCollapsed ? item.label : undefined}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex items-center gap-3 px-3 py-2 rounded transition-colors duration-150 whitespace-nowrap ${
                      isActive
                        ? 'bg-[#2563EB] text-white font-semibold'
                        : 'text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#1E293B]'
                    } ${sidebarCollapsed ? 'justify-center' : ''}`}
                  >
                    <Icon className="w-4 h-4 shrink-0" aria-hidden={true} />
                    {!sidebarCollapsed && (
                      <span className="text-[14px] leading-5">{item.label}</span>
                    )}
                  </Link>
                );
              })}
            </div>

            <div className="flex flex-col gap-1">
              {!sidebarCollapsed && (
                <span className="px-3 py-1 text-[11px] font-semibold text-[#94A3B8] uppercase tracking-wider">
                  Fulfillment &amp; Admin
                </span>
              )}
              {FULFILLMENT_NAV.map((item) => {
                const isActive = pathname === item.href;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    title={sidebarCollapsed ? item.label : undefined}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex items-center gap-3 px-3 py-2 rounded transition-colors duration-150 whitespace-nowrap ${
                      isActive
                        ? 'bg-[#2563EB] text-white font-semibold'
                        : 'text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#1E293B]'
                    } ${sidebarCollapsed ? 'justify-center' : ''}`}
                  >
                    <Icon className="w-4 h-4 shrink-0" aria-hidden={true} />
                    {!sidebarCollapsed && (
                      <span className="text-[14px] leading-5">{item.label}</span>
                    )}
                  </Link>
                );
              })}
            </div>
          </nav>
        </div>

        {/* Bottom User Profile Badge */}
        <div className="p-3 border-t border-[#1E293B] shrink-0">
          <div
            className={`flex items-center gap-3 px-2 py-2 rounded bg-[#1E293B] ${
              sidebarCollapsed ? 'justify-center' : ''
            }`}
          >
            <SmartImage
              src={IMAGES.managerAvatar}
              alt="Marcus Vance"
              fallbackText="MV"
              className="w-9 h-9 rounded-full object-cover shrink-0 border border-[#94A3B8]"
            />
            {!sidebarCollapsed && (
              <div className="min-w-0 flex-1">
                <p className="text-[14px] font-semibold text-[#F8FAFC] truncate">
                  Marcus Vance
                </p>
                <p className="text-[12px] text-[#94A3B8] truncate">
                  Admin / Floor Manager
                </p>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main Workspace Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Persistent Top Bar (64px, #FFFFFF, bottom border #E2E8F0) */}
        <header className="no-print h-16 shrink-0 bg-white border-b border-[#E2E8F0] px-4 lg:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 w-full max-w-md">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden w-9 h-9 rounded border border-[#E2E8F0] flex items-center justify-center text-[#475569] hover:bg-[#F1F5F9]"
            >
              <Menu className="w-4 h-4" />
            </button>

            {/* Global Search Input */}
            <div className="relative flex-1">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (quickSearchResults[0]) {
                    router.push(quickSearchResults[0].href);
                    setSearchFocused(false);
                  }
                }}
                role="search"
                className="relative flex items-center w-full"
              >
                <Search
                  className="w-4 h-4 text-[#64748B] absolute left-3 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="global-search"
                  type="search"
                  value={globalSearch}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                  onChange={(e) => setGlobalSearch(e.target.value)}
                  aria-label="Search by SKU, Batch ID, or Client"
                  placeholder="Search by SKU, Batch ID, or Client..."
                  className="w-full pl-9 pr-3 py-2 rounded bg-[#F8FAFC] border border-[#E2E8F0] text-[14px] text-[#0F172A] placeholder:text-[#64748B] focus:outline-none focus:bg-white focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB] transition-colors"
                />
              </form>

              {/* Quick Jump Results Dropdown */}
              {searchFocused && quickSearchResults.length > 0 && (
                <div className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-[#E2E8F0] rounded-md shadow-lg z-50 divide-y divide-[#E2E8F0] overflow-hidden">
                  {quickSearchResults.map((res, idx) => (
                    <button
                      key={`${res.href}-${idx}`}
                      type="button"
                      onMouseDown={() => {
                        router.push(res.href);
                        setSearchFocused(false);
                      }}
                      className="w-full px-3.5 py-2.5 text-left hover:bg-[#F8FAFC] flex items-center justify-between gap-2 transition-colors"
                    >
                      <span className="text-[13px] font-semibold text-[#0F172A] truncate">
                        {res.label}
                      </span>
                      <span className="font-mono text-[11px] text-[#64748B] shrink-0">
                        {res.sub}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Global Actions */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setIsNewBatchModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-[#2563EB] text-white hover:bg-[#004AC6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 transition-colors text-[14px] font-semibold whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">New Production Batch</span>
              <span className="sm:hidden">New Batch</span>
            </button>

            {/* Low-Stock Alert Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setAlertsOpen(!alertsOpen)}
                aria-label={`Low-stock alerts (${activeAlertCount} active)`}
                className="relative inline-flex items-center justify-center w-9 h-9 rounded bg-white border border-[#E2E8F0] text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] transition-colors"
              >
                <Bell className="w-4 h-4" />
                {activeAlertCount > 0 && (
                  <span
                    aria-hidden="true"
                    className="absolute -top-0.5 -right-0.5 inline-block w-2.5 h-2.5 rounded-full bg-[#DC2626] ring-2 ring-white"
                  />
                )}
              </button>

              {alertsOpen && (
                <div className="absolute right-0 top-full mt-2 w-80 bg-white border border-[#E2E8F0] rounded-md shadow-lg z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-[#E2E8F0] flex items-center justify-between bg-[#F8FAFC]">
                    <span className="text-[13px] font-semibold text-[#0F172A]">
                      Active Floor &amp; Stock Alerts
                    </span>
                    <button
                      type="button"
                      onClick={() => setAlertsOpen(false)}
                      className="text-[#64748B] hover:text-[#0F172A]"
                      aria-label="Close alerts"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="divide-y divide-[#E2E8F0] max-h-72 overflow-y-auto">
                    {lowStockMaterials.map((mat) => (
                      <Link
                        key={mat.code}
                        href="/materials"
                        onClick={() => setAlertsOpen(false)}
                        className="px-4 py-3 flex items-start gap-2.5 hover:bg-[#F8FAFC] transition-colors"
                      >
                        <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
                        <div className="min-w-0 flex-1">
                          <p className="text-[13px] font-semibold text-[#0F172A] truncate">
                            {mat.name}
                          </p>
                          <p className="text-[12px] text-[#475569] tabular-nums">
                            {mat.currentStock} {mat.unit} left (Min: {mat.reorderLevel})
                          </p>
                        </div>
                      </Link>
                    ))}
                    <Link
                      href="/production"
                      onClick={() => setAlertsOpen(false)}
                      className="px-4 py-3 flex items-start gap-2.5 hover:bg-[#F8FAFC] transition-colors"
                    >
                      <Clock className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
                      <div className="min-w-0 flex-1">
                        <p className="text-[13px] font-semibold text-[#0F172A] truncate">
                          {urgentBatchCount} Urgent Batches on Floor
                        </p>
                        <p className="text-[12px] text-[#475569]">
                          Review stage bottlenecks in Kanban
                        </p>
                      </div>
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Screen Content */}
        <motion.main
          key={pathname}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          className="flex-1 p-4 lg:p-6 flex flex-col gap-6 min-w-0"
        >
          {children}
        </motion.main>
      </div>

      {/* New Production Batch Modal */}
      <AnimatePresence>
        {isNewBatchModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.15 }}
              className="w-full max-w-lg bg-white border border-[#E2E8F0] rounded-md shadow-xl overflow-hidden"
            >
              <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between bg-[#F8FAFC]">
                <div>
                  <h2 className="text-[16px] font-semibold text-[#0F172A]">
                    New Production Batch
                  </h2>
                  <p className="text-[12px] text-[#475569]">
                    Schedule a footwear batch onto the Cutting floor pipeline
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsNewBatchModalOpen(false)}
                  className="w-8 h-8 rounded flex items-center justify-center text-[#64748B] hover:bg-[#E2E8F0]"
                  aria-label="Close modal"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleCreateBatch} className="p-5 flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[12px] font-semibold text-[#0F172A]">
                    Shoe Model
                  </label>
                  <select
                    value={batchSku}
                    onChange={(e) => setBatchSku(e.target.value)}
                    className="w-full py-2 px-3 rounded border border-[#E2E8F0] bg-[#F8FAFC] text-[14px] text-[#0F172A] focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
                  >
                    {models.map((m) => (
                      <option key={m.sku} value={m.sku}>
                        {m.sku} — {m.name} ({m.category})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[12px] font-semibold text-[#0F172A]">
                      Colorway
                    </label>
                    <input
                      type="text"
                      required
                      value={batchColorway}
                      onChange={(e) => setBatchColorway(e.target.value)}
                      className="w-full py-2 px-3 rounded border border-[#E2E8F0] bg-[#F8FAFC] text-[14px] text-[#0F172A] focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[12px] font-semibold text-[#0F172A]">
                      Total Pairs
                    </label>
                    <input
                      type="number"
                      min={12}
                      step={12}
                      required
                      value={batchPairs}
                      onChange={(e) => setBatchPairs(Number(e.target.value))}
                      className="w-full py-2 px-3 rounded border border-[#E2E8F0] bg-[#F8FAFC] font-mono text-[14px] text-[#0F172A] tabular-nums focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[12px] font-semibold text-[#0F172A]">
                      Assembly Line
                    </label>
                    <select
                      value={batchLine}
                      onChange={(e) =>
                        setBatchLine(e.target.value as 'Line A' | 'Line B' | 'Line C')
                      }
                      className="w-full py-2 px-3 rounded border border-[#E2E8F0] bg-[#F8FAFC] text-[14px] text-[#0F172A]"
                    >
                      <option value="Line A">Line A</option>
                      <option value="Line B">Line B</option>
                      <option value="Line C">Line C</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[12px] font-semibold text-[#0F172A]">
                      Priority
                    </label>
                    <select
                      value={batchPriority}
                      onChange={(e) =>
                        setBatchPriority(e.target.value as 'Urgent' | 'Normal')
                      }
                      className="w-full py-2 px-3 rounded border border-[#E2E8F0] bg-[#F8FAFC] text-[14px] text-[#0F172A]"
                    >
                      <option value="Normal">Normal</option>
                      <option value="Urgent">Urgent</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[12px] font-semibold text-[#0F172A]">
                      Line Lead
                    </label>
                    <input
                      type="text"
                      required
                      value={batchLead}
                      onChange={(e) => setBatchLead(e.target.value)}
                      className="w-full py-2 px-3 rounded border border-[#E2E8F0] bg-[#F8FAFC] text-[14px] text-[#0F172A]"
                    />
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-end gap-3 border-t border-[#E2E8F0]">
                  <button
                    type="button"
                    onClick={() => setIsNewBatchModalOpen(false)}
                    className="px-4 py-2 rounded border border-[#E2E8F0] bg-white text-[#0F172A] text-[13px] font-semibold hover:bg-[#F1F5F9]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded bg-[#2563EB] text-white text-[13px] font-semibold hover:bg-[#004AC6]"
                  >
                    Launch Production Batch
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="no-print fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-md bg-[#0F172A] text-white border border-[#1E293B] shadow-lg text-[13px] font-medium"
          >
            <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
