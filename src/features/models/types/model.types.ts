export const MODEL_CATEGORIES = ['sneaker', 'boot', 'casual', 'formal', 'sandal'] as const;
export type ModelCategory = (typeof MODEL_CATEGORIES)[number];

export const BOM_COMPONENTS = [
    'upper',
    'lining',
    'insole',
    'midsole',
    'outsole',
    'laces',
    'adhesive',
    'hardware',
    'packaging',
] as const;
export type BomComponent = (typeof BOM_COMPONENTS)[number];

export type Colorway = {
    id: string;
    modelId: string;
    nameEn: string;
    nameAr: string;
    /** Business color names, see shared/constants/colors. */
    colors: string[];
    swatchHex: string;
    rackLocation: string;
    ean13: string;
    isActive: boolean;
};

export type BomItem = {
    id: string;
    materialId: string;
    materialCode: string;
    materialNameEn: string;
    materialNameAr: string;
    unit: string;
    unitPrice: number;
    component: BomComponent;
    qtyPerPair: number;
};

export type ShoeModel = {
    id: string;
    sku: string;
    nameEn: string;
    nameAr: string;
    category: ModelCategory;
    imageUrl: string;
    wholesalePrice: number;
    bomRevision: string;
    /** Sold without an EU number. */
    oneSize: boolean;
    isActive: boolean;
    bom: BomItem[];
    colorways: Colorway[];
    /** Material cost of one pair at the latest purchase prices. */
    unitCost: number;
};

export type ModelInput = Pick<
    ShoeModel,
    | 'sku'
    | 'nameEn'
    | 'nameAr'
    | 'category'
    | 'imageUrl'
    | 'wholesalePrice'
    | 'bomRevision'
    | 'oneSize'
    | 'isActive'
>;

export type ColorwayInput = Omit<Colorway, 'id' | 'swatchHex'>;

export type BomItemInput = {
    modelId: string;
    materialId: string;
    component: BomComponent;
    qtyPerPair: number;
};

export type ColorwayRow = {
    id: string;
    model_id: string;
    name_en: string;
    name_ar: string;
    colors: string[];
    swatch_hex: string;
    rack_location: string;
    ean13: string | null;
    is_active: boolean;
};

export type ModelRow = {
    id: string;
    sku: string;
    name_en: string;
    name_ar: string;
    category: ModelCategory;
    image_url: string;
    wholesale_price: number;
    bom_revision: string;
    one_size: boolean;
    is_active: boolean;
    colorways: ColorwayRow[];
    bom_items: {
        id: string;
        material_id: string;
        component: BomComponent;
        qty_per_pair: number;
        materials: {
            code: string;
            name_en: string;
            name_ar: string;
            unit: string;
            last_price: number;
        };
    }[];
};
