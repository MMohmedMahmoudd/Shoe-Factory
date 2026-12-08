import { EAN13_MODULES, encodeEan13, isGuardModule } from '../lib/ean13';

// Quiet zones required around the symbol, in modules.
const LEFT = 11;
const RIGHT = 7;
const WIDTH = LEFT + EAN13_MODULES + RIGHT;

/** A scannable EAN-13. Always black on white, whatever the theme. `code` must be valid. */
export default function Barcode({ code }: { code: string }) {
    const modules = encodeEan13(code);
    const digit = (value: string, x: number) => (
        <text key={x} x={x} y={72} textAnchor="middle">
            {value}
        </text>
    );

    return (
        <svg
            direction="ltr"
            role="img"
            aria-label={code}
            viewBox={`0 0 ${WIDTH} 76`}
            className="h-auto w-full max-w-60"
            shapeRendering="crispEdges"
        >
            <rect width={WIDTH} height={76} fill="#fff" />
            <g fill="#000">
                {[...modules].map(
                    (bit, index) =>
                        bit === '1' && (
                            <rect
                                key={index}
                                x={LEFT + index}
                                y={3}
                                width={1}
                                height={isGuardModule(index) ? 66 : 60}
                            />
                        ),
                )}
            </g>
            <g fill="#000" fontSize={9} fontFamily="monospace">
                {digit(code[0], 5)}
                {[...code.slice(1, 7)].map((value, i) => digit(value, LEFT + 6.5 + i * 7))}
                {[...code.slice(7)].map((value, i) => digit(value, LEFT + 53.5 + i * 7))}
            </g>
        </svg>
    );
}
