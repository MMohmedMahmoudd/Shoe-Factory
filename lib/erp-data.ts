export const IMAGES = {
  managerAvatar:
    'https://lh3.googleusercontent.com/aida/ALJJyrBwNWDLXLKd1is8gYnYnGI-Qcr9dFXlG4gjwolJIl3WxjCO5sCMo6JniAGp_6PGPMlAZAo6eNlpXVjbpkFChS_7PL3h8scKyDzmxtnrU3M9L3omepBzHEuLGpqlOn3-O_oageByWjkhwnc5qgv-STUCkyIR-6T7dVCzjR1JSMkAlvaYREYvH2certx_a5KJqrUryv72jFfGBC5OmH6et4t-uO79bJLUp6fIHtcUdPoWYKvfsQnVeLXzPQ',
  runner:
    'https://lh3.googleusercontent.com/aida/ALJJyrCZXQTzscdHqoOAT-VbpJkIgHIVBpeSjR4nFPYGubWpAG3__Qx-Fqj4QzARuX_1owBIruI8XZ2ZDbR87Kh_L7PiuSe2Y_qfVbDjsQDSQZRZmKmRtfpqjbavDhZMELu8OD_I4LRoTwwdbwC31rn7_Lwp8weSHbyCRQTVhatZAFJLdfRgqs1zgMyoRm-N5wUEAWOvzYkJ7h5u87dP2ISVIQfq37xspgoWitUc2HLVK0jcLs2Sez5OOVHdTjPacewY',
  boot:
    'https://lh3.googleusercontent.com/aida/ALJJyrBXzG8h7zuWpn2HX4vthYLEhs36IIxxC72oKRRPjpqiZu64xSJCQxv84nDP9EKqONwfxjNKyj88413MQADJciIlUKxeOwB4skUHULTmAbMDiZ4uy7HWzYpBiVGHWaN_hEqr93MpKv8lEvZcdeeirOJX2t8e55cacc-3mlnWiXJFhUsEgFUhKVXbDWNdlF4u6vm-8hKmGJUBv1s484NrRmcGGcpoDZ27Uc1S46xwDwKR4WKc21vBopVhTg',
  loafer:
    'https://lh3.googleusercontent.com/aida/ALJJyrAfrfr29zJiq_xE_QFh79UPTChJmaTbg9FEy1kORDtnWYF5BWn_XK28e8HXGVuO7glQruKHLMGSJ78hVmijhV8mknd66OXrFDVGviiL2r_Uwg4ZKlnHysM05r2xoiVFYSgXOV6UMwDhDMOUssFl6Z1UOdBFx1JqoKlSbihuOiIe3y-NsLJ6_3HrtfH3HbjfVwUS4n-znt_UEckdA15uVrR8kQEZWqtYEl6QhDvIPbBGCiA3EkEQeRdoPm2Yei0',
  hiker:
    'https://lh3.googleusercontent.com/aida/ALJJyrDEwj_zdUMJG80yrXebMl6bLOASHWFl3VbsKP8l4tbxUZfoOY9xIpih9uQgRCqR5TPa6gm5uX0G09cub4MaZqoNRVhXX1oIclp8xg4a91DmcC_6g88fC5DDqYNBStSORgdIjod1IQhd3W0wPRzEuHlC2kxgSahW5AFCjdJdyeRYjE8DYre6ybRs7-5QvN1Wsrf3Rb3WsRvL8U9EU-RYLYbZRz-rx-gCp6d7gMZIagV0wTrjFSDzDg9eAOF3',
};

export interface BomItem {
  id: string;
  materialName: string;
  category: string;
  unit: string;
  qtyPerPair: number;
  unitCost: number;
}

export interface ShoeModel {
  sku: string;
  name: string;
  category: 'Sneaker' | 'Boot' | 'Casual';
  image: string;
  bomRev: string;
  wholesalePrice: number;
  bom: BomItem[];
}

export interface MatrixColorway {
  id: string;
  name: string;
  swatchHex: string;
  quantities: number[]; // length 8 for EU 38..45
}

export interface SizeRunTemplate {
  id: string;
  name: string;
  badgeText: string;
  isActiveBadge?: boolean;
  ratioLabel: string;
  ratios: number[]; // EU 38..45
}

export interface StockMovement {
  id: string;
  type: 'requisition' | 'delivery';
  timestamp: string;
  party: string;
  deltaText: string;
  reference: string;
}

export interface RawMaterial {
  code: string;
  name: string;
  variant: string;
  category:
    | 'Leather & Synthetics'
    | 'Soles & Heels'
    | 'Adhesives & Chemicals'
    | 'Accessories & Packaging';
  supplier: string;
  currentStock: number;
  reorderLevel: number;
  unit: string;
  lastPrice: number;
  movements: StockMovement[];
}

export type KanbanStageIndex = 0 | 1 | 2 | 3 | 4;

export interface KanbanBatch {
  id: string;
  sku: string;
  modelName: string;
  colorway: string;
  image: string;
  line: 'Line A' | 'Line B' | 'Line C';
  pairs: number;
  stage: KanbanStageIndex;
  daysInStage: number;
  lead: string;
  priority: 'Urgent' | 'Normal' | 'QC Ready';
  estCompletion: string;
  progress: number;
}

export interface DashboardBatch {
  id: string;
  modelName: string;
  sku: string;
  image: string;
  totalPairs: number;
  currentStage: string;
  stageTone: 'secondary' | 'warning' | 'success' | 'danger' | 'neutral';
  assignedLine: string;
  estCompletion: string;
  progress: number;
}

export interface QcInspection {
  id: string;
  timestamp: string;
  batchId: string;
  model: string;
  stage: string;
  inspector: string;
  passedPairs: number;
  defectsFound: number;
  actionTaken: 'None' | 'Rework' | 'Scrap';
  status: 'Passed' | 'Hold' | 'Flagged';
}

export interface FinishedGoodsItem {
  sku: string;
  modelName: string;
  colorway: string;
  image: string;
  rackBin: string;
  rackGroup: 'Rack A' | 'Rack B' | 'Rack C' | 'Rack D';
  cartons: number;
  wholesalePrice: number;
  ean13: string;
  sizes: {
    eu39: number;
    eu40: number;
    eu41: number;
    eu42: number;
    eu43: number;
    eu44: number;
    eu45: number;
  };
}

export interface WholesaleLineItem {
  sku: string;
  modelName: string;
  colorway: string;
  image: string;
  sizes: number[]; // EU 39..45 (7 values)
  unitPrice: number;
  stockStatus: 'Ready in Stock' | 'Needs Production';
}

export interface WholesaleOrder {
  id: string;
  clientName: string;
  hub: string;
  accountNo: string;
  deliveryDeadline: string;
  paymentStatus: 'Partial (50% Paid)' | 'Paid in Full' | 'Net-30 Pending';
  status: 'pending' | 'production' | 'ready' | 'dispatched';
  items: WholesaleLineItem[];
}

export interface WorkerPayroll {
  id: string;
  name: string;
  department: 'Cutting' | 'Stitching' | 'Lasting' | 'Finishing';
  dailyPairs: number;
  ratePerPair: number;
  defectDeductions: number;
}

export const INITIAL_SHOE_MODELS: ShoeModel[] = [
  {
    sku: 'SF-RUN-204',
    name: 'Apex Knit Runner',
    category: 'Sneaker',
    image: IMAGES.runner,
    bomRev: 'BOM Rev 2.4',
    wholesalePrice: 54.0,
    bom: [
      { id: 'bom-1', materialName: 'Nappa Trim Leather', category: 'Upper Leather', unit: 'sq.ft', qtyPerPair: 1.4, unitCost: 4.5 },
      { id: 'bom-2', materialName: 'EVA Phylon Outsole', category: 'Outsole', unit: 'pair', qtyPerPair: 1.0, unitCost: 6.8 },
      { id: 'bom-3', materialName: 'OrthoLite Foam Insole', category: 'Insole', unit: 'pair', qtyPerPair: 1.0, unitCost: 2.15 },
      { id: 'bom-4', materialName: 'Waxed Polyester Laces', category: 'Laces', unit: 'pair', qtyPerPair: 1.0, unitCost: 0.65 },
      { id: 'bom-5', materialName: 'PU Cement Adhesive', category: 'Glue', unit: 'gram', qtyPerPair: 45.0, unitCost: 0.03 },
      { id: 'bom-6', materialName: 'Branded Shoebox + Tissue', category: 'Box', unit: 'pcs', qtyPerPair: 1.0, unitCost: 1.15 },
    ],
  },
  {
    sku: 'SF-BOT-112',
    name: 'Summit Heritage Boot',
    category: 'Boot',
    image: IMAGES.boot,
    bomRev: 'BOM Rev 3.1',
    wholesalePrice: 82.0,
    bom: [
      { id: 'bot-1', materialName: 'Full-Grain Cowhide', category: 'Upper Leather', unit: 'sq.ft', qtyPerPair: 2.8, unitCost: 4.5 },
      { id: 'bot-2', materialName: 'Vibram Lug Outsole', category: 'Outsole', unit: 'pair', qtyPerPair: 1.0, unitCost: 7.2 },
      { id: 'bot-3', materialName: 'Vegetable-Tan Leather Welt', category: 'Midsole', unit: 'pair', qtyPerPair: 1.0, unitCost: 4.85 },
      { id: 'bot-4', materialName: 'Brass Speed Hooks & Eyelets', category: 'Hardware', unit: 'set', qtyPerPair: 1.0, unitCost: 2.4 },
      { id: 'bot-5', materialName: 'Taslan Heavy Duty Laces', category: 'Laces', unit: 'pair', qtyPerPair: 1.0, unitCost: 1.1 },
      { id: 'bot-6', materialName: 'PU Cement Adhesive', category: 'Glue', unit: 'gram', qtyPerPair: 60.0, unitCost: 0.03 },
      { id: 'bot-7', materialName: 'Reinforced Boot Box', category: 'Box', unit: 'pcs', qtyPerPair: 1.0, unitCost: 1.8 },
    ],
  },
  {
    sku: 'SF-CAS-309',
    name: 'Metro Suede Loafer',
    category: 'Casual',
    image: IMAGES.loafer,
    bomRev: 'BOM Rev 1.8',
    wholesalePrice: 48.0,
    bom: [
      { id: 'cas-1', materialName: 'Brushed Calf Suede', category: 'Upper Leather', unit: 'sq.ft', qtyPerPair: 2.1, unitCost: 5.4 },
      { id: 'cas-2', materialName: 'Natural Gum Cup Outsole', category: 'Outsole', unit: 'pair', qtyPerPair: 1.0, unitCost: 5.9 },
      { id: 'cas-3', materialName: 'Pigskin Comfort Lining', category: 'Lining', unit: 'sq.ft', qtyPerPair: 1.2, unitCost: 2.0 },
      { id: 'cas-4', materialName: 'Latex Arch Insole', category: 'Insole', unit: 'pair', qtyPerPair: 1.0, unitCost: 1.45 },
      { id: 'cas-5', materialName: 'Water-Based Primer Glue', category: 'Glue', unit: 'gram', qtyPerPair: 30.0, unitCost: 0.03 },
      { id: 'cas-6', materialName: 'Branded Shoebox + Dust Bag', category: 'Box', unit: 'pcs', qtyPerPair: 1.0, unitCost: 1.21 },
    ],
  },
  {
    sku: 'SF-TRL-401',
    name: 'Ridge Trail Hiker',
    category: 'Sneaker',
    image: IMAGES.hiker,
    bomRev: 'BOM Rev 2.0',
    wholesalePrice: 66.0,
    bom: [
      { id: 'trl-1', materialName: 'Waterproof Ripstop & Suede', category: 'Upper Leather', unit: 'sq.ft', qtyPerPair: 2.0, unitCost: 4.9 },
      { id: 'trl-2', materialName: 'All-Terrain Lug Outsole', category: 'Outsole', unit: 'pair', qtyPerPair: 1.0, unitCost: 8.1 },
      { id: 'trl-3', materialName: 'Dual-Density EVA Midsole', category: 'Midsole', unit: 'pair', qtyPerPair: 1.0, unitCost: 4.2 },
      { id: 'trl-4', materialName: 'Gusseted Mesh Tongue', category: 'Lining', unit: 'pair', qtyPerPair: 1.0, unitCost: 1.9 },
      { id: 'trl-5', materialName: 'Corded Trail Laces', category: 'Laces', unit: 'pair', qtyPerPair: 1.0, unitCost: 0.85 },
      { id: 'trl-6', materialName: 'PU Cement Adhesive', category: 'Glue', unit: 'gram', qtyPerPair: 50.0, unitCost: 0.03 },
      { id: 'trl-7', materialName: 'Branded Shoebox + Tissue', category: 'Box', unit: 'pcs', qtyPerPair: 1.0, unitCost: 1.15 },
    ],
  },
];

export const SIZE_RUN_TEMPLATES: SizeRunTemplate[] = [
  {
    id: 'mens-12',
    name: "Men's Standard 12-Pair Carton",
    badgeText: 'Active',
    isActiveBadge: true,
    ratioLabel: '40:1 • 41:2 • 42:3 • 43:3 • 44:2 • 45:1',
    ratios: [0, 0, 1, 2, 3, 3, 2, 1],
  },
  {
    id: 'womens-12',
    name: "Women's Standard 12-Pair Carton",
    badgeText: '12 pairs',
    ratioLabel: '36:1 • 37:2 • 38:3 • 39:3 • 40:2 • 41:1',
    ratios: [3, 3, 2, 1, 0, 0, 0, 0],
  },
  {
    id: 'extended-18',
    name: 'Extended Athletic Run 18-Pair',
    badgeText: '18 pairs',
    ratioLabel: '38:1 • 39:2 • 40:3 • 41:3 • 42:3 • 43:3 • 44:2 • 45:1',
    ratios: [1, 2, 3, 3, 3, 3, 2, 1],
  },
];

export const INITIAL_MATRIX_COLORWAYS: MatrixColorway[] = [
  {
    id: 'cw-1',
    name: 'Triple White',
    swatchHex: '#FFFFFF',
    quantities: [0, 0, 40, 80, 120, 120, 80, 40],
  },
  {
    id: 'cw-2',
    name: 'Core Black',
    swatchHex: '#0F172A',
    quantities: [0, 0, 30, 60, 90, 90, 60, 30],
  },
  {
    id: 'cw-3',
    name: 'Navy / Gum',
    swatchHex: '#004AC6',
    quantities: [0, 0, 30, 60, 90, 90, 60, 30],
  },
];

export const INITIAL_RAW_MATERIALS: RawMaterial[] = [
  {
    code: 'RM-LTH-104',
    name: 'Full-Grain Cowhide',
    variant: 'Tan Saddle',
    category: 'Leather & Synthetics',
    supplier: 'Tuscany Tannery',
    currentStock: 140,
    reorderLevel: 300,
    unit: 'sq.ft',
    lastPrice: 4.5,
    movements: [
      { id: 'm1', type: 'requisition', timestamp: 'Today, 10:15', party: 'Cutting Line A-1', deltaText: '-180 sq.ft', reference: 'Issued to Batch B-2026-083 (Summit Boot)' },
      { id: 'm2', type: 'requisition', timestamp: 'Dec 07, 14:40', party: 'Cutting Line B-2', deltaText: '-220 sq.ft', reference: 'Issued to Batch B-2026-081 (Ridge Trail Hiker)' },
      { id: 'm3', type: 'delivery', timestamp: 'Dec 04, 09:00', party: 'Tuscany Tannery', deltaText: '+500 sq.ft', reference: 'Received via PO-8821 • $4.50/sq.ft' },
      { id: 'm4', type: 'requisition', timestamp: 'Dec 02, 11:20', party: 'Cutting Line A-1', deltaText: '-140 sq.ft', reference: 'Issued to Batch B-2026-079 (Apex Runner)' },
    ],
  },
  {
    code: 'RM-SOL-218',
    name: 'Vibram Lug Outsole',
    variant: 'Charcoal #42',
    category: 'Soles & Heels',
    supplier: 'Vibram Industrial',
    currentStock: 85,
    reorderLevel: 200,
    unit: 'pairs',
    lastPrice: 7.2,
    movements: [
      { id: 'm21', type: 'requisition', timestamp: 'Today, 09:30', party: 'Sole Press Line C-1', deltaText: '-115 pairs', reference: 'Issued to Batch B-2026-081 (Ridge Trail Hiker)' },
      { id: 'm22', type: 'delivery', timestamp: 'Dec 05, 16:00', party: 'Vibram Industrial', deltaText: '+200 pairs', reference: 'Received via PO-8834 • $7.20/pair' },
    ],
  },
  {
    code: 'RM-ADH-041',
    name: 'PU Cement Adhesive',
    variant: 'Solvent-Free',
    category: 'Adhesives & Chemicals',
    supplier: 'ChemBond Corp',
    currentStock: 12,
    reorderLevel: 25,
    unit: 'kg',
    lastPrice: 28.5,
    movements: [
      { id: 'm31', type: 'requisition', timestamp: 'Today, 08:15', party: 'Sole Attaching Line B-2', deltaText: '-8 kg', reference: 'Issued to Batch B-2026-083 (Summit Boot)' },
      { id: 'm32', type: 'delivery', timestamp: 'Dec 01, 11:00', party: 'ChemBond Corp', deltaText: '+30 kg', reference: 'Received via PO-8802 • $28.50/kg' },
    ],
  },
  {
    code: 'RM-SOL-109',
    name: 'EVA Phylon Outsole',
    variant: 'Cloud White',
    category: 'Soles & Heels',
    supplier: 'Vibram Industrial',
    currentStock: 1450,
    reorderLevel: 400,
    unit: 'pairs',
    lastPrice: 6.8,
    movements: [
      { id: 'm41', type: 'delivery', timestamp: 'Dec 06, 13:20', party: 'Vibram Industrial', deltaText: '+1,000 pairs', reference: 'Received via PO-8840 • $6.80/pair' },
      { id: 'm42', type: 'requisition', timestamp: 'Dec 05, 10:00', party: 'Sole Press Line A-1', deltaText: '-360 pairs', reference: 'Issued to Batch #B-1048 (Apex Knit Runner)' },
    ],
  },
  {
    code: 'RM-LTH-202',
    name: 'Brushed Calf Suede',
    variant: 'Dark Espresso',
    category: 'Leather & Synthetics',
    supplier: 'Tuscany Tannery',
    currentStock: 920,
    reorderLevel: 250,
    unit: 'sq.ft',
    lastPrice: 5.4,
    movements: [
      { id: 'm51', type: 'delivery', timestamp: 'Dec 03, 15:10', party: 'Tuscany Tannery', deltaText: '+600 sq.ft', reference: 'Received via PO-8818 • $5.40/sq.ft' },
    ],
  },
  {
    code: 'RM-PKG-501',
    name: 'Branded Shoebox',
    variant: 'Kraft / Slate',
    category: 'Accessories & Packaging',
    supplier: 'Apex Trim Ltd.',
    currentStock: 3200,
    reorderLevel: 800,
    unit: 'pcs',
    lastPrice: 1.15,
    movements: [
      { id: 'm61', type: 'delivery', timestamp: 'Dec 02, 09:45', party: 'Apex Trim Ltd.', deltaText: '+2,000 pcs', reference: 'Received via PO-8811 • $1.15/pc' },
    ],
  },
];

export const INITIAL_DASHBOARD_BATCHES: DashboardBatch[] = [
  {
    id: 'B-2026-084',
    modelName: 'Apex Knit Runner',
    sku: 'SF-RUN-204',
    image: IMAGES.runner,
    totalPairs: 1200,
    currentStage: 'Lasting',
    stageTone: 'secondary',
    assignedLine: 'Line A-1',
    estCompletion: 'Dec 08, 17:30',
    progress: 75,
  },
  {
    id: 'B-2026-083',
    modelName: 'Summit Heritage Boot',
    sku: 'SF-BOT-112',
    image: IMAGES.boot,
    totalPairs: 850,
    currentStage: 'Sole Attaching',
    stageTone: 'warning',
    assignedLine: 'Line C-2',
    estCompletion: 'Dec 08, 18:00',
    progress: 80,
  },
  {
    id: 'B-2026-082',
    modelName: 'Metro Suede Loafer',
    sku: 'SF-CAS-309',
    image: IMAGES.loafer,
    totalPairs: 640,
    currentStage: 'Finishing',
    stageTone: 'success',
    assignedLine: 'Line A-3',
    estCompletion: 'Dec 08, 15:15',
    progress: 92,
  },
  {
    id: 'B-2026-081',
    modelName: 'Ridge Trail Hiker',
    sku: 'SF-TRL-401',
    image: IMAGES.hiker,
    totalPairs: 1150,
    currentStage: 'Delayed • Lasting',
    stageTone: 'danger',
    assignedLine: 'Line C-1',
    estCompletion: 'Dec 09, 10:30',
    progress: 50,
  },
  {
    id: 'B-2026-079',
    modelName: 'Apex Knit Runner',
    sku: 'SF-RUN-204',
    image: IMAGES.runner,
    totalPairs: 980,
    currentStage: 'Stitching',
    stageTone: 'neutral',
    assignedLine: 'Line B-2',
    estCompletion: 'Dec 09, 14:00',
    progress: 40,
  },
];

export const INITIAL_KANBAN_BATCHES: KanbanBatch[] = [
  {
    id: '#B-1048',
    sku: 'SF-RUN-204',
    modelName: 'Apex Knit Runner',
    colorway: 'Triple White',
    image: IMAGES.runner,
    line: 'Line A',
    pairs: 360,
    stage: 0,
    daysInStage: 0.8,
    lead: 'Elena R.',
    priority: 'Urgent',
    estCompletion: 'Dec 09, 16:00',
    progress: 20,
  },
  {
    id: '#B-1049',
    sku: 'SF-TRL-405',
    modelName: 'Ridge Trail Hiker',
    colorway: 'Olive / Gum',
    image: IMAGES.hiker,
    line: 'Line C',
    pairs: 240,
    stage: 0,
    daysInStage: 1.1,
    lead: 'David C.',
    priority: 'Normal',
    estCompletion: 'Dec 10, 12:00',
    progress: 20,
  },
  {
    id: '#B-1045',
    sku: 'SF-BOT-108',
    modelName: 'Summit Heritage Boot',
    colorway: 'Chestnut Tan',
    image: IMAGES.boot,
    line: 'Line B',
    pairs: 240,
    stage: 1,
    daysInStage: 2.4,
    lead: 'Mateo S.',
    priority: 'Urgent',
    estCompletion: 'Dec 09, 14:30',
    progress: 40,
  },
  {
    id: '#B-1046',
    sku: 'SF-LOA-312',
    modelName: 'Metro Suede Loafer',
    colorway: 'Navy / Gum',
    image: IMAGES.loafer,
    line: 'Line C',
    pairs: 300,
    stage: 1,
    daysInStage: 1.5,
    lead: 'Priya N.',
    priority: 'Normal',
    estCompletion: 'Dec 10, 09:00',
    progress: 40,
  },
  {
    id: '#B-1042',
    sku: 'SF-RUN-204',
    modelName: 'Apex Knit Runner',
    colorway: 'Core Black',
    image: IMAGES.runner,
    line: 'Line A',
    pairs: 240,
    stage: 2,
    daysInStage: 2.1,
    lead: 'Elena R.',
    priority: 'Urgent',
    estCompletion: 'Dec 08, 19:00',
    progress: 60,
  },
  {
    id: '#B-1041',
    sku: 'SF-BOT-108',
    modelName: 'Summit Heritage Boot',
    colorway: 'Dark Espresso',
    image: IMAGES.boot,
    line: 'Line B',
    pairs: 400,
    stage: 2,
    daysInStage: 3.4,
    lead: 'Mateo S.',
    priority: 'Normal',
    estCompletion: 'Dec 09, 11:00',
    progress: 60,
  },
  {
    id: '#B-1039',
    sku: 'SF-TRL-405',
    modelName: 'Ridge Trail Hiker',
    colorway: 'Slate / Amber',
    image: IMAGES.hiker,
    line: 'Line C',
    pairs: 320,
    stage: 3,
    daysInStage: 1.4,
    lead: 'David C.',
    priority: 'Normal',
    estCompletion: 'Dec 08, 18:30',
    progress: 80,
  },
  {
    id: '#B-1038',
    sku: 'SF-RUN-204',
    modelName: 'Apex Knit Runner',
    colorway: 'Cobalt / White',
    image: IMAGES.runner,
    line: 'Line A',
    pairs: 280,
    stage: 3,
    daysInStage: 1.0,
    lead: 'Elena R.',
    priority: 'Normal',
    estCompletion: 'Dec 08, 17:45',
    progress: 80,
  },
  {
    id: '#B-1036',
    sku: 'SF-LOA-312',
    modelName: 'Metro Suede Loafer',
    colorway: 'Sand Suede',
    image: IMAGES.loafer,
    line: 'Line C',
    pairs: 260,
    stage: 4,
    daysInStage: 0.5,
    lead: 'Priya N.',
    priority: 'QC Ready',
    estCompletion: 'Dec 08, 15:15',
    progress: 95,
  },
];

export const INITIAL_QC_INSPECTIONS: QcInspection[] = [
  { id: 'qc-1', timestamp: '12:14', batchId: '#B-1036', model: 'Metro Suede Loafer', stage: '5. Finishing, QC & Boxing', inspector: 'Tariq Mensah', passedPairs: 256, defectsFound: 4, actionTaken: 'Rework', status: 'Passed' },
  { id: 'qc-2', timestamp: '11:42', batchId: '#B-1039', model: 'Ridge Trail Hiker', stage: '4. Sole Attaching & Pressing', inspector: 'Tariq Mensah', passedPairs: 312, defectsFound: 8, actionTaken: 'Rework', status: 'Hold' },
  { id: 'qc-3', timestamp: '10:55', batchId: '#B-1041', model: 'Summit Heritage Boot', stage: '3. Lasting & Assembly', inspector: 'Hannah Lin', passedPairs: 388, defectsFound: 12, actionTaken: 'Scrap', status: 'Flagged' },
  { id: 'qc-4', timestamp: '09:30', batchId: '#B-1038', model: 'Apex Knit Runner', stage: '4. Sole Attaching & Pressing', inspector: 'Tariq Mensah', passedPairs: 274, defectsFound: 6, actionTaken: 'Rework', status: 'Passed' },
  { id: 'qc-5', timestamp: '08:18', batchId: '#B-1035', model: 'Apex Knit Runner', stage: '5. Finishing, QC & Boxing', inspector: 'Hannah Lin', passedPairs: 220, defectsFound: 0, actionTaken: 'None', status: 'Passed' },
];

export const INITIAL_FINISHED_GOODS: FinishedGoodsItem[] = [
  {
    sku: 'SF-RUN-204',
    modelName: 'Apex Knit Runner',
    colorway: 'Triple White',
    image: IMAGES.runner,
    rackBin: 'Rack A-04',
    rackGroup: 'Rack A',
    cartons: 120,
    wholesalePrice: 42.0,
    ean13: '8901425002041',
    sizes: { eu39: 120, eu40: 180, eu41: 240, eu42: 320, eu43: 280, eu44: 200, eu45: 100 },
  },
  {
    sku: 'SF-BOT-108',
    modelName: 'Summit Heritage Boot',
    colorway: 'Chestnut Tan',
    image: IMAGES.boot,
    rackBin: 'Rack B-11',
    rackGroup: 'Rack B',
    cartons: 88,
    wholesalePrice: 68.5,
    ean13: '8901425001082',
    sizes: { eu39: 84, eu40: 132, eu41: 192, eu42: 240, eu43: 204, eu44: 120, eu45: 84 },
  },
  {
    sku: 'SF-LOA-312',
    modelName: 'Metro Suede Loafer',
    colorway: 'Navy / Gum',
    image: IMAGES.loafer,
    rackBin: 'Rack C-02',
    rackGroup: 'Rack C',
    cartons: 110,
    wholesalePrice: 38.0,
    ean13: '8901425003123',
    sizes: { eu39: 110, eu40: 165, eu41: 220, eu42: 275, eu43: 240, eu44: 190, eu45: 120 },
  },
  {
    sku: 'SF-TRL-405',
    modelName: 'Ridge Trail Hiker',
    colorway: 'Olive / Gum',
    image: IMAGES.hiker,
    rackBin: 'Rack D-08',
    rackGroup: 'Rack D',
    cartons: 94,
    wholesalePrice: 54.0,
    ean13: '8901425004052',
    sizes: { eu39: 96, eu40: 144, eu41: 216, eu42: 240, eu43: 192, eu44: 144, eu45: 96 },
  },
];

export const INITIAL_WHOLESALE_ORDERS: WholesaleOrder[] = [
  {
    id: '#ORD-889',
    clientName: 'Nordic Footwear Group',
    hub: 'Oslo Distribution Hub',
    accountNo: 'Account #NFG-402',
    deliveryDeadline: 'Dec 18, 2026',
    paymentStatus: 'Partial (50% Paid)',
    status: 'production',
    items: [
      { sku: 'SF-RUN-204', modelName: 'Apex Knit Runner', colorway: 'Triple White', image: IMAGES.runner, sizes: [20, 40, 60, 80, 60, 40, 20], unitPrice: 42, stockStatus: 'Ready in Stock' },
      { sku: 'SF-LOA-312', modelName: 'Metro Suede Loafer', colorway: 'Navy / Gum', image: IMAGES.loafer, sizes: [15, 30, 45, 60, 45, 30, 15], unitPrice: 38, stockStatus: 'Ready in Stock' },
      { sku: 'SF-BOT-108', modelName: 'Summit Heritage Boot', colorway: 'Chestnut Tan', image: IMAGES.boot, sizes: [10, 20, 35, 50, 45, 30, 10], unitPrice: 68.5, stockStatus: 'Needs Production' },
    ],
  },
  {
    id: '#ORD-890',
    clientName: 'Alpine Outdoor Retail',
    hub: 'Zurich Central Depot',
    accountNo: 'Account #AOR-118',
    deliveryDeadline: 'Dec 21, 2026',
    paymentStatus: 'Net-30 Pending',
    status: 'pending',
    items: [
      { sku: 'SF-TRL-405', modelName: 'Ridge Trail Hiker', colorway: 'Olive / Gum', image: IMAGES.hiker, sizes: [12, 24, 36, 48, 36, 24, 12], unitPrice: 54, stockStatus: 'Ready in Stock' },
      { sku: 'SF-BOT-108', modelName: 'Summit Heritage Boot', colorway: 'Chestnut Tan', image: IMAGES.boot, sizes: [10, 15, 25, 30, 25, 15, 10], unitPrice: 68.5, stockStatus: 'Needs Production' },
    ],
  },
  {
    id: '#ORD-885',
    clientName: 'Vanguard Urban Stores',
    hub: 'London Docklands DC',
    accountNo: 'Account #VUS-209',
    deliveryDeadline: 'Dec 12, 2026',
    paymentStatus: 'Paid in Full',
    status: 'ready',
    items: [
      { sku: 'SF-RUN-204', modelName: 'Apex Knit Runner', colorway: 'Triple White', image: IMAGES.runner, sizes: [30, 45, 60, 75, 60, 45, 30], unitPrice: 42, stockStatus: 'Ready in Stock' },
      { sku: 'SF-LOA-312', modelName: 'Metro Suede Loafer', colorway: 'Navy / Gum', image: IMAGES.loafer, sizes: [20, 30, 40, 50, 40, 30, 20], unitPrice: 38, stockStatus: 'Ready in Stock' },
    ],
  },
  {
    id: '#ORD-878',
    clientName: 'Benelux Step Partners',
    hub: 'Rotterdam Port Logistics',
    accountNo: 'Account #BSP-314',
    deliveryDeadline: 'Dec 07, 2026',
    paymentStatus: 'Paid in Full',
    status: 'dispatched',
    items: [
      { sku: 'SF-TRL-405', modelName: 'Ridge Trail Hiker', colorway: 'Olive / Gum', image: IMAGES.hiker, sizes: [15, 25, 40, 50, 40, 25, 15], unitPrice: 54, stockStatus: 'Ready in Stock' },
    ],
  },
];

export const INITIAL_WORKERS_PAYROLL: WorkerPayroll[] = [
  { id: 'EMP-104', name: 'Carlos Mendez', department: 'Cutting', dailyPairs: 185, ratePerPair: 0.95, defectDeductions: 3.8 },
  { id: 'EMP-112', name: 'Linh Nguyen', department: 'Stitching', dailyPairs: 142, ratePerPair: 1.3, defectDeductions: 0.0 },
  { id: 'EMP-119', name: 'Amara Okafor', department: 'Stitching', dailyPairs: 128, ratePerPair: 1.3, defectDeductions: 5.2 },
  { id: 'EMP-127', name: 'Mateo Silva', department: 'Lasting', dailyPairs: 110, ratePerPair: 1.45, defectDeductions: 2.9 },
  { id: 'EMP-134', name: 'Priya Nair', department: 'Finishing', dailyPairs: 196, ratePerPair: 0.85, defectDeductions: 0.0 },
  { id: 'EMP-141', name: 'Tomasz Kowalski', department: 'Finishing', dailyPairs: 172, ratePerPair: 0.85, defectDeductions: 1.7 },
];

export const WEEKLY_STAGE_OUTPUT = [
  { day: 'Mon', cutting: 130, stitching: 140, lasting: 115, soleAttaching: 115, finishing: 120 },
  { day: 'Tue', cutting: 145, stitching: 145, lasting: 130, soleAttaching: 130, finishing: 130 },
  { day: 'Wed', cutting: 125, stitching: 125, lasting: 115, soleAttaching: 105, finishing: 120 },
  { day: 'Thu', cutting: 150, stitching: 155, lasting: 135, soleAttaching: 135, finishing: 135 },
  { day: 'Fri', cutting: 145, stitching: 145, lasting: 140, soleAttaching: 135, finishing: 130 },
  { day: 'Today', cutting: 135, stitching: 135, lasting: 130, soleAttaching: 120, finishing: 120, isToday: true },
];
