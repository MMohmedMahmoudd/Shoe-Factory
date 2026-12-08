'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { ROLES, useSession, type Profile, type Role } from '@/features/auth';
import Badge from '@/shared/components/Badge';
import Button from '@/shared/components/Button';
import { Card, CardHeader } from '@/shared/components/Card';
import { Input, Select } from '@/shared/components/Field';
import { EmptyState, QueryGate } from '@/shared/components/States';
import { Table, TBody, Td, Th, THead } from '@/shared/components/Table';
import { useAction } from '@/shared/hooks/useAction';
import { getUsers, saveUser } from '../services/users.service';

function UserRow({ user, isSelf }: { user: Profile; isSelf: boolean }) {
    const t = useTranslations('settings');
    const tc = useTranslations('common');
    const [name, setName] = useState(user.fullName);
    const [role, setRole] = useState<Role>(user.role);
    const save = useAction(saveUser, tc('saved'), ['users', 'session']);
    const dirty = name.trim() !== user.fullName || role !== user.role;
    const draft = { ...user, fullName: name.trim(), role };

    return (
        <tr>
            <Td>
                <Input
                    aria-label={`${t('users.name')} — ${user.email}`}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    className="h-9 min-w-40"
                />
            </Td>
            <Td className="text-xs">
                <span dir="ltr">{user.email}</span>{' '}
                {isSelf && <Badge tone="info">{t('users.you')}</Badge>}
            </Td>
            <Td>
                <Select
                    aria-label={`${t('users.role')} — ${user.email}`}
                    value={role}
                    onChange={(event) => setRole(event.target.value as Role)}
                    className="h-9 min-w-40"
                >
                    {ROLES.map((value) => (
                        <option key={value} value={value}>
                            {t(`roles.${value}`)}
                        </option>
                    ))}
                </Select>
            </Td>
            <Td>
                <Badge tone={user.isActive ? 'success' : 'warning'}>
                    {user.isActive ? tc('active') : t('users.pending')}
                </Badge>
            </Td>
            <Td className="text-end whitespace-nowrap">
                <div className="flex justify-end gap-2">
                    <Button
                        size="sm"
                        variant="secondary"
                        disabled={!dirty || save.isPending}
                        onClick={() => save.mutate(draft)}
                    >
                        {tc('save')}
                    </Button>
                    <Button
                        size="sm"
                        variant={user.isActive ? 'ghost' : 'primary'}
                        // Deactivating yourself would lock you out of this page.
                        disabled={isSelf || save.isPending}
                        onClick={() => save.mutate({ ...draft, isActive: !user.isActive })}
                    >
                        {t(user.isActive ? 'users.deactivate' : 'users.approve')}
                    </Button>
                </div>
            </Td>
        </tr>
    );
}

export default function UsersPanel() {
    const t = useTranslations('settings.users');
    const tc = useTranslations('common');
    const { data: session } = useSession();
    const users = useQuery({ queryKey: ['users'], queryFn: getUsers });

    return (
        <Card>
            <CardHeader title={t('title')} description={t('description')} />
            <QueryGate queries={[users]}>
                {users.data?.length === 0 ? (
                    <EmptyState />
                ) : (
                    <Table>
                        <THead>
                            <Th>{t('name')}</Th>
                            <Th>{t('email')}</Th>
                            <Th>{t('role')}</Th>
                            <Th>{tc('status')}</Th>
                            <Th className="text-end">{tc('actions')}</Th>
                        </THead>
                        <TBody>
                            {users.data?.map((user) => (
                                <UserRow
                                    key={`${user.id}|${user.fullName}|${user.role}|${user.isActive}`}
                                    user={user}
                                    isSelf={user.id === session?.id}
                                />
                            ))}
                        </TBody>
                    </Table>
                )}
            </QueryGate>
        </Card>
    );
}
