import * as api from './settings.api';
import type { FactorySettings, ProductionLine } from '../types/settings.types';

export async function getSettings(): Promise<FactorySettings> {
    const row = await api.fetchSettings();
    return {
        factoryNameEn: row.factory_name_en,
        factoryNameAr: row.factory_name_ar,
        plantName: row.plant_name,
        address: row.address,
        phone: row.phone,
        email: row.email,
        taxNumber: row.tax_number,
        cartonSize: row.carton_size,
        dailyTargetPairs: row.daily_target_pairs,
        vatRate: Number(row.vat_rate),
        qcTargetPassRate: Number(row.qc_target_pass_rate),
        qcHoldPercent: Number(row.qc_hold_percent),
        qcRejectPercent: Number(row.qc_reject_percent),
        stageDelayDays: Number(row.stage_delay_days),
    };
}

export async function saveSettings(input: FactorySettings): Promise<void> {
    await api.updateSettings({
        factory_name_en: input.factoryNameEn,
        factory_name_ar: input.factoryNameAr,
        plant_name: input.plantName,
        address: input.address,
        phone: input.phone,
        email: input.email,
        tax_number: input.taxNumber,
        carton_size: input.cartonSize,
        daily_target_pairs: input.dailyTargetPairs,
        vat_rate: input.vatRate,
        qc_target_pass_rate: input.qcTargetPassRate,
        qc_hold_percent: input.qcHoldPercent,
        qc_reject_percent: input.qcRejectPercent,
        stage_delay_days: input.stageDelayDays,
    });
}

export async function getLines(): Promise<ProductionLine[]> {
    const rows = await api.fetchLines();
    return rows.map((row) => ({
        id: row.id,
        code: row.code,
        name: row.name,
        isActive: row.is_active,
    }));
}

export async function saveLine(input: Omit<ProductionLine, 'id'>, id?: string): Promise<void> {
    await api.upsertLine({ code: input.code, name: input.name, is_active: input.isActive }, id);
}

export async function removeLine(id: string): Promise<void> {
    await api.deleteLine(id);
}
