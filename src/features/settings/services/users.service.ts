import { mapProfile, type Profile } from '@/features/auth';
import * as api from './users.api';

/** Accounts waiting for approval come first. */
export async function getUsers(): Promise<Profile[]> {
    const rows = await api.fetchProfiles();
    return rows.map(mapProfile).sort((a, b) => Number(a.isActive) - Number(b.isActive));
}

export async function saveUser(user: Profile): Promise<void> {
    await api.updateProfile(user.id, {
        full_name: user.fullName,
        role: user.role,
        is_active: user.isActive,
    });
}
