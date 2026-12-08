'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  ShoeModel,
  BomItem,
  MatrixColorway,
  RawMaterial,
  KanbanBatch,
  KanbanStageIndex,
  DashboardBatch,
  QcInspection,
  FinishedGoodsItem,
  WholesaleOrder,
  WorkerPayroll,
  INITIAL_SHOE_MODELS,
  INITIAL_MATRIX_COLORWAYS,
  INITIAL_RAW_MATERIALS,
  INITIAL_KANBAN_BATCHES,
  INITIAL_DASHBOARD_BATCHES,
  INITIAL_QC_INSPECTIONS,
  INITIAL_FINISHED_GOODS,
  INITIAL_WHOLESALE_ORDERS,
  INITIAL_WORKERS_PAYROLL,
} from './erp-data';

interface ErpState {
  models: ShoeModel[];
  matrixModelSku: string;
  matrixColorways: MatrixColorway[];
  rawMaterials: RawMaterial[];
  kanbanBatches: KanbanBatch[];
  dashboardBatches: DashboardBatch[];
  qcInspections: QcInspection[];
  finishedGoods: FinishedGoodsItem[];
  wholesaleOrders: WholesaleOrder[];
  workersPayroll: WorkerPayroll[];
  qcCounters: {
    inspectedToday: number;
    reworkPairs: number;
    rejectedPairs: number;
  };
}

interface NewBatchInput {
  sku: string;
  colorway: string;
  pairs: number;
  line: 'Line A' | 'Line B' | 'Line C';
  priority: 'Urgent' | 'Normal';
  lead: string;
}

interface ErpContextValue extends ErpState {
  globalSearch: string;
  setGlobalSearch: (q: string) => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (v: boolean) => void;
  isNewBatchModalOpen: boolean;
  setIsNewBatchModalOpen: (v: boolean) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;

  // Actions
  createProductionBatch: (input: NewBatchInput) => string;
  advanceKanbanBatch: (batchId: string) => void;
  addBomItem: (sku: string, item: Omit<BomItem, 'id'>) => void;
  removeBomItem: (sku: string, itemId: string) => void;
  setMatrixModelSku: (sku: string) => void;
  updateMatrixCell: (colorwayId: string, sizeIdx: number, qty: number) => void;
  applyMatrixTemplate: (ratios: number[]) => void;
  addMatrixColorway: (name: string, swatchHex: string) => void;
  receiveRawMaterialStock: (
    code: string,
    qty: number,
    poNumber: string,
    unitPrice?: number
  ) => void;
  submitQcInspection: (entry: {
    batchId: string;
    model: string;
    stage: string;
    inspector: string;
    defectsFound: number;
    batchPairs?: number;
  }) => void;
  updateWholesaleOrderStatus: (
    orderId: string,
    status: WholesaleOrder['status']
  ) => void;
  updateWorkerDailyPairs: (workerId: string, pairs: number) => void;
}

const DEFAULT_STATE: ErpState = {
  models: INITIAL_SHOE_MODELS,
  matrixModelSku: 'SF-RUN-204',
  matrixColorways: INITIAL_MATRIX_COLORWAYS,
  rawMaterials: INITIAL_RAW_MATERIALS,
  kanbanBatches: INITIAL_KANBAN_BATCHES,
  dashboardBatches: INITIAL_DASHBOARD_BATCHES,
  qcInspections: INITIAL_QC_INSPECTIONS,
  finishedGoods: INITIAL_FINISHED_GOODS,
  wholesaleOrders: INITIAL_WHOLESALE_ORDERS,
  workersPayroll: INITIAL_WORKERS_PAYROLL,
  qcCounters: {
    inspectedToday: 1280,
    reworkPairs: 34,
    rejectedPairs: 12,
  },
};

const STORAGE_KEY = 'soleflow_erp_state_v1';

const ErpContext = createContext<ErpContextValue | null>(null);

export function ErpProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<ErpState>(DEFAULT_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isNewBatchModalOpen, setIsNewBatchModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as Partial<ErpState>;
          setState((prev) => ({
            ...prev,
            ...parsed,
          }));
        }
      } catch {
        // ignore invalid storage
      }
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state, hydrated]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3200);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const createProductionBatch = useCallback(
    (input: NewBatchInput) => {
      const model =
        state.models.find((m) => m.sku === input.sku) || state.models[0];
      const nextNum = 1050 + state.kanbanBatches.length;
      const kanbanId = `#B-${nextNum}`;
      const dashId = `B-2026-0${85 + state.dashboardBatches.length}`;

      const newKanban: KanbanBatch = {
        id: kanbanId,
        sku: model.sku,
        modelName: model.name,
        colorway: input.colorway,
        image: model.image,
        line: input.line,
        pairs: input.pairs,
        stage: 0,
        daysInStage: 0.1,
        lead: input.lead || 'Elena R.',
        priority: input.priority,
        estCompletion: 'Dec 10, 16:00',
        progress: 15,
      };

      const newDash: DashboardBatch = {
        id: dashId,
        modelName: model.name,
        sku: model.sku,
        image: model.image,
        totalPairs: input.pairs,
        currentStage: 'Cutting',
        stageTone: 'neutral',
        assignedLine: `${input.line}-1`,
        estCompletion: 'Dec 10, 16:00',
        progress: 15,
      };

      setState((prev) => ({
        ...prev,
        kanbanBatches: [newKanban, ...prev.kanbanBatches],
        dashboardBatches: [newDash, ...prev.dashboardBatches],
      }));

      showToast(`Created production batch ${kanbanId} (${input.pairs.toLocaleString()} pairs)`);
      return kanbanId;
    },
    [state.models, state.kanbanBatches.length, state.dashboardBatches.length, showToast]
  );

  const advanceKanbanBatch = useCallback(
    (batchId: string) => {
      setState((prev) => ({
        ...prev,
        kanbanBatches: prev.kanbanBatches.map((b) => {
          if (b.id !== batchId || b.stage >= 4) return b;
          const nextStage = (b.stage + 1) as KanbanStageIndex;
          return {
            ...b,
            stage: nextStage,
            daysInStage: 0.1,
            priority: nextStage === 4 ? 'QC Ready' : b.priority,
            progress: Math.min(95, (nextStage + 1) * 20),
          };
        }),
      }));
      showToast(`Advanced batch ${batchId} to next production stage`);
    },
    [showToast]
  );

  const addBomItem = useCallback(
    (sku: string, item: Omit<BomItem, 'id'>) => {
      const newItem: BomItem = {
        ...item,
        id: `bom-${Date.now()}`,
      };
      setState((prev) => ({
        ...prev,
        models: prev.models.map((m) =>
          m.sku === sku ? { ...m, bom: [...m.bom, newItem] } : m
        ),
      }));
      showToast(`Added ${item.materialName} to ${sku} BOM`);
    },
    [showToast]
  );

  const removeBomItem = useCallback(
    (sku: string, itemId: string) => {
      setState((prev) => ({
        ...prev,
        models: prev.models.map((m) =>
          m.sku === sku
            ? { ...m, bom: m.bom.filter((item) => item.id !== itemId) }
            : m
        ),
      }));
      showToast('Removed material from BOM');
    },
    [showToast]
  );

  const setMatrixModelSku = useCallback((sku: string) => {
    setState((prev) => ({ ...prev, matrixModelSku: sku }));
  }, []);

  const updateMatrixCell = useCallback(
    (colorwayId: string, sizeIdx: number, qty: number) => {
      const safeQty = Math.max(0, Math.floor(qty || 0));
      setState((prev) => ({
        ...prev,
        matrixColorways: prev.matrixColorways.map((cw) => {
          if (cw.id !== colorwayId) return cw;
          const next = [...cw.quantities];
          next[sizeIdx] = safeQty;
          return { ...cw, quantities: next };
        }),
      }));
    },
    []
  );

  const applyMatrixTemplate = useCallback(
    (ratios: number[]) => {
      const multipliers = [40, 30, 30];
      setState((prev) => ({
        ...prev,
        matrixColorways: prev.matrixColorways.map((cw, idx) => {
          const mult = multipliers[idx] ?? 25;
          return {
            ...cw,
            quantities: ratios.map((r) => r * mult),
          };
        }),
      }));
      showToast('Populated matrix from size-run template');
    },
    [showToast]
  );

  const addMatrixColorway = useCallback(
    (name: string, swatchHex: string) => {
      const newCw: MatrixColorway = {
        id: `cw-${Date.now()}`,
        name: name.trim(),
        swatchHex,
        quantities: [0, 0, 20, 40, 60, 60, 40, 20],
      };
      setState((prev) => ({
        ...prev,
        matrixColorways: [...prev.matrixColorways, newCw],
      }));
      showToast(`Added colorway "${name}" to matrix`);
    },
    [showToast]
  );

  const receiveRawMaterialStock = useCallback(
    (code: string, qty: number, poNumber: string, unitPrice?: number) => {
      const safeQty = Math.max(1, qty);
      setState((prev) => ({
        ...prev,
        rawMaterials: prev.rawMaterials.map((mat) => {
          if (mat.code !== code) return mat;
          const price = unitPrice ?? mat.lastPrice;
          return {
            ...mat,
            currentStock: mat.currentStock + safeQty,
            lastPrice: price,
            movements: [
              {
                id: `mov-${Date.now()}`,
                type: 'delivery',
                timestamp: 'Just now',
                party: mat.supplier,
                deltaText: `+${safeQty.toLocaleString()} ${mat.unit}`,
                reference: `Received via ${poNumber} • $${price.toFixed(2)}/${mat.unit}`,
              },
              ...mat.movements,
            ],
          };
        }),
      }));
      showToast(`Received +${safeQty} stock for ${code} (${poNumber})`);
    },
    [showToast]
  );

  const submitQcInspection = useCallback(
    (entry: {
      batchId: string;
      model: string;
      stage: string;
      inspector: string;
      defectsFound: number;
      batchPairs?: number;
    }) => {
      const totalPairs = entry.batchPairs ?? 240;
      const passedPairs = Math.max(0, totalPairs - entry.defectsFound);
      const actionTaken: QcInspection['actionTaken'] =
        entry.defectsFound === 0
          ? 'None'
          : entry.defectsFound > 8
          ? 'Scrap'
          : 'Rework';
      const status: QcInspection['status'] =
        entry.defectsFound > 8
          ? 'Flagged'
          : entry.defectsFound > 5
          ? 'Hold'
          : 'Passed';

      const newLog: QcInspection = {
        id: `qc-${Date.now()}`,
        timestamp: 'Just now',
        batchId: entry.batchId,
        model: entry.model,
        stage: entry.stage,
        inspector: entry.inspector,
        passedPairs,
        defectsFound: entry.defectsFound,
        actionTaken,
        status,
      };

      setState((prev) => ({
        ...prev,
        qcInspections: [newLog, ...prev.qcInspections],
        qcCounters: {
          inspectedToday: prev.qcCounters.inspectedToday + totalPairs,
          reworkPairs:
            prev.qcCounters.reworkPairs +
            (actionTaken === 'Rework' ? entry.defectsFound : 0),
          rejectedPairs:
            prev.qcCounters.rejectedPairs +
            (actionTaken === 'Scrap' ? entry.defectsFound : 0),
        },
      }));
      showToast(`Logged QC report for ${entry.batchId} (${status})`);
    },
    [showToast]
  );

  const updateWholesaleOrderStatus = useCallback(
    (orderId: string, status: WholesaleOrder['status']) => {
      setState((prev) => ({
        ...prev,
        wholesaleOrders: prev.wholesaleOrders.map((ord) =>
          ord.id === orderId ? { ...ord, status } : ord
        ),
      }));
      showToast(`Updated order ${orderId} status`);
    },
    [showToast]
  );

  const updateWorkerDailyPairs = useCallback(
    (workerId: string, pairs: number) => {
      const safePairs = Math.max(0, Math.floor(pairs || 0));
      setState((prev) => ({
        ...prev,
        workersPayroll: prev.workersPayroll.map((w) =>
          w.id === workerId ? { ...w, dailyPairs: safePairs } : w
        ),
      }));
    },
    []
  );

  return (
    <ErpContext.Provider
      value={{
        ...state,
        globalSearch,
        setGlobalSearch,
        sidebarCollapsed,
        setSidebarCollapsed,
        isNewBatchModalOpen,
        setIsNewBatchModalOpen,
        toastMessage,
        showToast,
        createProductionBatch,
        advanceKanbanBatch,
        addBomItem,
        removeBomItem,
        setMatrixModelSku,
        updateMatrixCell,
        applyMatrixTemplate,
        addMatrixColorway,
        receiveRawMaterialStock,
        submitQcInspection,
        updateWholesaleOrderStatus,
        updateWorkerDailyPairs,
      }}
    >
      {children}
    </ErpContext.Provider>
  );
}

export function useErp() {
  const ctx = useContext(ErpContext);
  if (!ctx) {
    throw new Error('useErp must be used inside ErpProvider');
  }
  return ctx;
}
