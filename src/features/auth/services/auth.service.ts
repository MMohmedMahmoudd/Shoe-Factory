import { fetchOwnProfile } from './auth.api';
import type { Profile, ProfileRow } from '../types/auth.types';

export const mapProfile = (row: ProfileRow): Profile => ({
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    role: row.role,
    isActive: row.is_active,
    theme: row.theme ?? null,
    customTheme: row.custom_theme ?? null,
});

export async function getOwnProfile(): Promise<Profile | null> {
    const row = await fetchOwnProfile();
    return row ? mapProfile(row) : null;
}
