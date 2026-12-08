import { mainSwatch } from '@/shared/constants/colors';
import * as api from './model.api';
import type {
    BomItem,
    BomItemInput,
    ColorwayInput,
    ModelInput,
    ModelRow,
    ShoeModel,
} from '../types/model.types';

export function mapModel(row: ModelRow): ShoeModel {
    const bom: BomItem[] = row.bom_items.map((item) => ({
        id: item.id,
        materialId: item.material_id,
        materialCode: item.materials.code,
        materialNameEn: item.materials.name_en,
        materialNameAr: item.materials.name_ar,
        unit: item.materials.unit,
        unitPrice: Number(item.materials.last_price),
        component: item.component,
        qtyPerPair: Number(item.qty_per_pair),
    }));

    return {
        id: row.id,
        sku: row.sku,
        nameEn: row.name_en,
        nameAr: row.name_ar,
        category: row.category,
        imageUrl: row.image_url,
        wholesalePrice: Number(row.wholesale_price),
        bomRevision: row.bom_revision,
        oneSize: row.one_size,
        isActive: row.is_active,
        bom,
        colorways: row.colorways
            .map((colorway) => ({
                id: colorway.id,
                modelId: colorway.model_id,
                nameEn: colorway.name_en,
                nameAr: colorway.name_ar,
                colors: colorway.colors,
                swatchHex: colorway.swatch_hex,
                rackLocation: colorway.rack_location,
                ean13: colorway.ean13 ?? '',
                isActive: colorway.is_active,
            }))
            .sort((a, b) => a.nameEn.localeCompare(b.nameEn)),
        unitCost: bom.reduce((sum, item) => sum + item.qtyPerPair * item.unitPrice, 0),
    };
}

export async function getModels(): Promise<ShoeModel[]> {
    return (await api.fetchModels()).map(mapModel);
}

export async function saveModel(input: ModelInput, id?: string): Promise<string> {
    const saved = await api.upsertModel(
        {
            sku: input.sku,
            name_en: input.nameEn,
            name_ar: input.nameAr,
            category: input.category,
            image_url: input.imageUrl,
            wholesale_price: input.wholesalePrice,
            bom_revision: input.bomRevision,
            one_size: input.oneSize,
            is_active: input.isActive,
        },
        id,
    );
    return saved.id;
}

export async function removeModel(id: string): Promise<void> {
    await api.deleteModel(id);
}

export async function addBomItem(input: BomItemInput): Promise<void> {
    await api.insertBomItem({
        model_id: input.modelId,
        material_id: input.materialId,
        component: input.component,
        qty_per_pair: input.qtyPerPair,
    });
}

export async function setBomQuantity(id: string, qtyPerPair: number): Promise<void> {
    await api.updateBomQuantity(id, qtyPerPair);
}

export async function removeBomItem(id: string): Promise<void> {
    await api.deleteBomItem(id);
}

export async function saveColorway(input: ColorwayInput, id?: string): Promise<void> {
    await api.upsertColorway(
        {
            model_id: input.modelId,
            name_en: input.nameEn,
            name_ar: input.nameAr,
            colors: input.colors,
            swatch_hex: mainSwatch(input.colors),
            rack_location: input.rackLocation,
            ean13: input.ean13 || null,
            is_active: input.isActive,
        },
        id,
    );
}

export async function removeColorway(id: string): Promise<void> {
    await api.deleteColorway(id);
}
