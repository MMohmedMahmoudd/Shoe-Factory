/** EAN-13 encoding: 95 modules between the start and end guards. */

const L_CODES = [
    '0001101',
    '0011001',
    '0010011',
    '0111101',
    '0100011',
    '0110001',
    '0101111',
    '0111011',
    '0110111',
    '0001011',
];
// R is the complement of L; G is R mirrored.
const R_CODES = L_CODES.map((code) => code.replace(/[01]/g, (bit) => (bit === '0' ? '1' : '0')));
const G_CODES = R_CODES.map((code) => code.split('').reverse().join(''));

// The first digit is not drawn: it is carried by the L/G mix of the left half.
const PARITY = [
    'LLLLLL',
    'LLGLGG',
    'LLGGLG',
    'LLGGGL',
    'LGLLGG',
    'LGGLLG',
    'LGGGLL',
    'LGLGLG',
    'LGLGGL',
    'LGGLGL',
];

export const EAN13_MODULES = 95;

export function checkDigit(first12: string): number {
    const sum = [...first12].reduce(
        (total, digit, index) => total + Number(digit) * (index % 2 === 0 ? 1 : 3),
        0,
    );
    return (10 - (sum % 10)) % 10;
}

export function isValidEan13(code: string): boolean {
    return /^\d{13}$/.test(code) && checkDigit(code.slice(0, 12)) === Number(code[12]);
}

/** The bar pattern as 95 characters, "1" = black module. */
export function encodeEan13(code: string): string {
    const digits = [...code].map(Number);
    const parity = PARITY[digits[0]];
    const left = digits
        .slice(1, 7)
        .map((digit, index) => (parity[index] === 'L' ? L_CODES : G_CODES)[digit])
        .join('');
    const right = digits
        .slice(7)
        .map((digit) => R_CODES[digit])
        .join('');

    return `101${left}01010${right}101`;
}

/** Guard bars are drawn longer than data bars. */
export const isGuardModule = (index: number) =>
    index < 3 || (index >= 45 && index < 50) || index >= 92;
