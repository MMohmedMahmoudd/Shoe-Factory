/** Downloads rows as CSV. Includes a BOM so Excel reads Arabic, and neutralises formulas. */
export function downloadCsv(fileName: string, rows: (string | number)[][]) {
    const cell = (value: string | number) => {
        let text = String(value);
        if (typeof value === 'string' && /^[=+\-@\t\r]/.test(text)) text = `'${text}`;
        return `"${text.replace(/"/g, '""')}"`;
    };
    const csv = rows.map((row) => row.map(cell).join(',')).join('\r\n');
    const bom = String.fromCharCode(0xfeff);
    const url = URL.createObjectURL(new Blob([bom + csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(url);
}
