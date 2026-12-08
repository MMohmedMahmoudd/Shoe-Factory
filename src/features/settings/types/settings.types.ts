export type FactorySettings = {
    factoryNameEn: string;
    factoryNameAr: string;
    plantName: string;
    address: string;
    phone: string;
    email: string;
    taxNumber: string;
    cartonSize: number;
    dailyTargetPairs: number;
    vatRate: number;
    qcTargetPassRate: number;
    qcHoldPercent: number;
    qcRejectPercent: number;
    stageDelayDays: number;
};

export type FactorySettingsRow = {
    factory_name_en: string;
    factory_name_ar: string;
    plant_name: string;
    address: string;
    phone: string;
    email: string;
    tax_number: string;
    carton_size: number;
    daily_target_pairs: number;
    vat_rate: number;
    qc_target_pass_rate: number;
    qc_hold_percent: number;
    qc_reject_percent: number;
    stage_delay_days: number;
};

export type ProductionLine = { id: string; code: string; name: string; isActive: boolean };
export type ProductionLineRow = { id: string; code: string; name: string; is_active: boolean };
