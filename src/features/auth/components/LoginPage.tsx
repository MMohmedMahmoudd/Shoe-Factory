'use client';

import React, { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import Button from '@/shared/components/Button';
import Field, { Input } from '@/shared/components/Field';
import { isSupabaseConfigured } from '@/shared/lib/supabase/env';
import { useSession } from '../hooks/useSession';
import AuthLayout from '../layouts/AuthLayout';
import { signInRequest, signUpRequest } from '../services/auth.api';
import SetupNotice from './SetupNotice';

export default function LoginPage() {
    const t = useTranslations('auth');
    const [mode, setMode] = useState<'signIn' | 'signUp'>('signIn');
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');
    const [isSubmitting, setSubmitting] = useState(false);
    const signedIn = Boolean(useSession().data);

    useEffect(() => {
        if (signedIn) window.location.replace('/');
    }, [signedIn]);

    if (!isSupabaseConfigured) return <SetupNotice />;

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const email = String(form.get('email'));
        const password = String(form.get('password'));

        setSubmitting(true);
        setError('');
        setNotice('');
        const { data, error: authError } =
            mode === 'signIn'
                ? await signInRequest(email, password)
                : await signUpRequest(email, password, String(form.get('fullName')));

        if (authError) {
            setError(
                authError.code === 'invalid_credentials'
                    ? t('wrongCredentials')
                    : authError.message,
            );
        } else if (data.session) {
            window.location.assign('/');
            return;
        } else {
            setNotice(t('confirmEmail'));
        }
        setSubmitting(false);
    };

    return (
        <AuthLayout title={t(`${mode}.title`)} description={t(`${mode}.description`)}>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                {mode === 'signUp' && (
                    <Field label={t('fullName')}>
                        <Input name="fullName" required autoComplete="name" />
                    </Field>
                )}
                <Field label={t('email')}>
                    <Input name="email" type="email" required autoComplete="email" dir="ltr" />
                </Field>
                <Field label={t('password')}>
                    <Input
                        name="password"
                        type="password"
                        required
                        minLength={8}
                        dir="ltr"
                        autoComplete={mode === 'signIn' ? 'current-password' : 'new-password'}
                    />
                </Field>
                {error && (
                    <p role="alert" className="text-sm text-danger">
                        {error}
                    </p>
                )}
                {notice && <p className="text-sm text-success-fg">{notice}</p>}
                <Button type="submit" isLoading={isSubmitting}>
                    {t(`${mode}.submit`)}
                </Button>
                <Button
                    variant="link"
                    onClick={() => {
                        setMode(mode === 'signIn' ? 'signUp' : 'signIn');
                        setError('');
                        setNotice('');
                    }}
                >
                    {t(`${mode}.switch`)}
                </Button>
            </form>
        </AuthLayout>
    );
}
