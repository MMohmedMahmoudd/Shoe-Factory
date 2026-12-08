import type { QcStatus } from '@/features/production';
import type { Tone } from '@/shared/components/Badge';

export const QC_TONES: Record<QcStatus, Tone> = {
    passed: 'success',
    hold: 'warning',
    rejected: 'danger',
};
