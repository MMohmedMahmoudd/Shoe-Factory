'use client';

import { useEffect, useRef } from 'react';

type Flake = { x: number; y: number; r: number; vy: number; sway: number; phase: number; a: number };

/** Gently falling, swaying snow on a canvas. Static when the user prefers reduced motion. */
export default function Snow() {
    const ref = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = ref.current;
        const ctx = canvas?.getContext('2d');
        if (!canvas || !ctx) return;
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        let w = 0;
        let h = 0;
        let flakes: Flake[] = [];
        let raf = 0;

        const build = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            w = window.innerWidth;
            h = window.innerHeight;
            canvas.width = w * dpr;
            canvas.height = h * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            const count = Math.round(Math.min(160, (w * h) / 9000));
            flakes = Array.from({ length: count }, () => {
                const d = Math.random();
                return {
                    x: Math.random() * w,
                    y: Math.random() * h,
                    r: 0.8 + d * 2.4,
                    vy: 0.15 + d * 0.7,
                    sway: 8 + Math.random() * 22,
                    phase: Math.random() * Math.PI * 2,
                    a: 0.35 + d * 0.55,
                };
            });
        };

        const draw = (t: number) => {
            ctx.clearRect(0, 0, w, h);
            ctx.fillStyle = '#ffffff';
            for (const f of flakes) {
                if (!reduced) {
                    f.y += f.vy;
                    if (f.y > h + 5) {
                        f.y = -5;
                        f.x = Math.random() * w;
                    }
                }
                const x = f.x + (reduced ? 0 : Math.sin(t * 0.0006 + f.phase) * f.sway);
                ctx.globalAlpha = f.a;
                ctx.beginPath();
                ctx.arc(x, f.y, f.r, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.globalAlpha = 1;
        };

        const loop = (t: number) => {
            draw(t);
            raf = requestAnimationFrame(loop);
        };
        build();
        if (reduced) draw(0);
        else raf = requestAnimationFrame(loop);
        const onResize = () => {
            build();
            if (reduced) draw(0);
        };
        window.addEventListener('resize', onResize);
        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener('resize', onResize);
        };
    }, []);

    return <canvas ref={ref} className="absolute inset-0 h-full w-full" />;
}
