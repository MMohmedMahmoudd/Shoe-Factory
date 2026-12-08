/** `YYYY-MM-DD` in the user's own time zone (what a date input expects). */
export function isoDate(date = new Date()): string {
    const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
    return local.toISOString().slice(0, 10);
}

export function addDays(days: number, from = new Date()): Date {
    const date = new Date(from);
    date.setDate(date.getDate() + days);
    return date;
}
