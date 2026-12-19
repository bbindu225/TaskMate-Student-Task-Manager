/**
 * Returns a Date representing midnight UTC for the current local calendar day.
 * Keeping due dates normalized to midnight UTC ensures a task due "today"
 * is never incorrectly marked overdue regardless of time of day.
 */
export function getStartOfTodayUTC() {
  const now = new Date();
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
}

/**
 * Parses a date string (preferring YYYY-MM-DD) into a midnight-UTC Date.
 * Returns null when the input is missing or invalid.
 */
export function parseDueDate(value) {
  if (!value) return null;

  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null;
    return new Date(
      Date.UTC(value.getUTCFullYear(), value.getUTCMonth(), value.getUTCDate())
    );
  }

  if (typeof value !== "string") return null;

  const trimmed = value.trim();
  const isoDateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);

  if (isoDateMatch) {
    const year = Number(isoDateMatch[1]);
    const month = Number(isoDateMatch[2]);
    const day = Number(isoDateMatch[3]);
    const date = new Date(Date.UTC(year, month - 1, day));

    // Reject rolled-over calendar dates such as 2026-02-31.
    if (
      date.getUTCFullYear() !== year ||
      date.getUTCMonth() !== month - 1 ||
      date.getUTCDate() !== day
    ) {
      return null;
    }
    return date;
  }

  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return null;

  return new Date(
    Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate())
  );
}

/**
 * Determines whether a task is overdue: pending and strictly before today.
 */
export function isTaskOverdue(task, todayUTC = getStartOfTodayUTC()) {
  if (!task || task.status !== "Pending" || !task.dueDate) {
    return false;
  }
  const due = parseDueDate(task.dueDate);
  if (!due) return false;
  return due.getTime() < todayUTC.getTime();
}

/**
 * Escapes special regular expression characters in user search strings
 * to prevent regex injection or unexpected query failures.
 */
export function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
