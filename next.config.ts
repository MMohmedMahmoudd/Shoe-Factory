import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
    // A static site in `out/`: all data is read from Supabase in the browser.
    output: 'export',
    turbopack: {
        root: __dirname,
    },
};

export default nextConfig;
