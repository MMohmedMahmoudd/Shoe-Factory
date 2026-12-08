import React from 'react';
import { cn } from '@/shared/lib/utils';

export const Table = ({ className, ...props }: React.ComponentProps<'table'>) => (
    <div className="w-full overflow-x-auto">
        <table className={cn('w-full border-collapse text-start', className)} {...props} />
    </div>
);

export const THead = ({ children }: { children: React.ReactNode }) => (
    <thead>
        <tr className="border-b border-line bg-surface-2">{children}</tr>
    </thead>
);

export const TBody = (props: React.ComponentProps<'tbody'>) => (
    <tbody className="divide-y divide-line" {...props} />
);

export const Th = ({ className, ...props }: React.ComponentProps<'th'>) => (
    <th
        className={cn(
            'px-3 py-2.5 text-start text-[11px] font-semibold whitespace-nowrap text-muted',
            className,
        )}
        {...props}
    />
);

export const Td = ({ className, ...props }: React.ComponentProps<'td'>) => (
    <td className={cn('px-3 py-3 text-sm text-fg', className)} {...props} />
);
