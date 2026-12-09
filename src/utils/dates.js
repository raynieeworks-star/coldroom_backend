const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;
const DATE_ONLY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const ISO_TIMESTAMP_PATTERN =
    /^(\d{4})-(\d{2})-(\d{2})T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})$/i;

function utcDay(year, month, day) {
    const date = new Date(0);
    date.setUTCHours(0, 0, 0, 0);
    date.setUTCFullYear(year, month, day);
    return date.getTime();
}

function isValidCalendarDate(year, month, day) {
    const parsedDate = new Date(`${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}T00:00:00.000Z`);
    return (
        Number.isFinite(parsedDate.getTime()) &&
        parsedDate.getUTCFullYear() === year &&
        parsedDate.getUTCMonth() === month - 1 &&
        parsedDate.getUTCDate() === day
    );
}

function toUtcCalendarDay(value, name) {
    if (value instanceof Date) {
        if (!Number.isFinite(value.getTime())) {
            throw new TypeError(`${name} must be a valid date`);
        }

        return utcDay(value.getUTCFullYear(), value.getUTCMonth(), value.getUTCDate());
    }

    if (typeof value === 'string') {
        const dateOnly = DATE_ONLY_PATTERN.exec(value);
        if (dateOnly) {
            const year = Number(dateOnly[1]);
            const month = Number(dateOnly[2]);
            const day = Number(dateOnly[3]);

            if (!isValidCalendarDate(year, month, day)) {
                throw new TypeError(`${name} must be a valid ISO 8601 date`);
            }

            return utcDay(year, month - 1, day);
        }

        const isoTimestamp = ISO_TIMESTAMP_PATTERN.exec(value);
        if (isoTimestamp) {
            const year = Number(isoTimestamp[1]);
            const month = Number(isoTimestamp[2]);
            const day = Number(isoTimestamp[3]);
            const timestamp = new Date(value);
            if (isValidCalendarDate(year, month, day) && Number.isFinite(timestamp.getTime())) {
                return utcDay(
                    timestamp.getUTCFullYear(),
                    timestamp.getUTCMonth(),
                    timestamp.getUTCDate(),
                );
            }
        }
    }

    throw new TypeError(`${name} must be a Date or an ISO 8601 date/timestamp`);
}

/**
 * Counts storage days inclusively. Prefer YYYY-MM-DD values from clients;
 * ISO timestamps with an explicit timezone are counted by their UTC date.
 */
export function inclusiveDays(startDate, endDate) {
    const startDay = toUtcCalendarDay(startDate, 'startDate');
    const endDay = toUtcCalendarDay(endDate, 'endDate');

    if (endDay < startDay) {
        throw new RangeError('endDate must be on or after startDate');
    }

    return (endDay - startDay) / MILLISECONDS_PER_DAY + 1;
}
