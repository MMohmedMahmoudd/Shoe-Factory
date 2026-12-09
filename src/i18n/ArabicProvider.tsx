'use client';

import React from 'react';
import { DirectionProvider } from '@base-ui/react/direction-provider';
import { NextIntlClientProvider } from 'next-intl';
// One folder per namespace under src/messages/<namespace>/ar.json — add new ones here.
import accounts from '../messages/accounts/ar.json';
import auditLog from '../messages/auditLog/ar.json';
import auth from '../messages/auth/ar.json';
import common from '../messages/common/ar.json';
import costs from '../messages/costs/ar.json';
import dailyClosing from '../messages/dailyClosing/ar.json';
import dashboard from '../messages/dashboard/ar.json';
import errors from '../messages/errors/ar.json';
import finishedGoods from '../messages/finishedGoods/ar.json';
import materials from '../messages/materials/ar.json';
import models from '../messages/models/ar.json';
import orders from '../messages/orders/ar.json';
import overview from '../messages/overview/ar.json';
import payroll from '../messages/payroll/ar.json';
import production from '../messages/production/ar.json';
import quality from '../messages/quality/ar.json';
import reports from '../messages/reports/ar.json';
import settings from '../messages/settings/ar.json';
import sizeMatrix from '../messages/sizeMatrix/ar.json';

const messages = {
    accounts,
    auditLog,
    auth,
    costs,
    dailyClosing,
    common,
    dashboard,
    errors,
    finishedGoods,
    materials,
    models,
    orders,
    overview,
    payroll,
    production,
    quality,
    reports,
    settings,
    sizeMatrix,
};

/** The app is Arabic only and right to left. */
export default function ArabicProvider({ children }: { children: React.ReactNode }) {
    return (
        <DirectionProvider direction="rtl">
            <NextIntlClientProvider locale="ar" messages={messages} timeZone="Africa/Cairo">
                {children}
            </NextIntlClientProvider>
        </DirectionProvider>
    );
}
