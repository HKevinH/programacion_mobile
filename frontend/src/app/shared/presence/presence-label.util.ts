export function formatLastSeenLabel(value: Date | string | null | undefined, now = new Date()): string | null {
    if (!value) return null;

    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) return null;

    const sameDay =
        date.getFullYear() === now.getFullYear()
        && date.getMonth() === now.getMonth()
        && date.getDate() === now.getDate();

    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    const isYesterday =
        date.getFullYear() === yesterday.getFullYear()
        && date.getMonth() === yesterday.getMonth()
        && date.getDate() === yesterday.getDate();

    const time = new Intl.DateTimeFormat('en-US', {
        hour: 'numeric',
        minute: '2-digit',
    }).format(date);

    if (sameDay) {
        return `Ultimo momento conectado: ${time}`;
    }

    if (isYesterday) {
        return `Ultimo momento conectado: Ayer a las ${time}`;
    }

    const fullDate = new Intl.DateTimeFormat('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    }).format(date);

    return `Ultimo momento conectado: ${fullDate} - ${time}`;
}
