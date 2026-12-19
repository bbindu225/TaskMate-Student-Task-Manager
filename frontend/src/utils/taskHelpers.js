export const PRIORITY_OPTIONS = ["High", "Medium", "Low"];
export const STATUS_OPTIONS = ["Pending", "Completed"];

export const SORT_OPTIONS = [
  { value: "dueDate_asc", label: "Due Date (Soonest)" },
  { value: "dueDate_desc", label: "Due Date (Latest)" },
  { value: "priority_desc", label: "Priority (High → Low)" },
  { value: "newest", label: "Recently Added" },
  { value: "oldest", label: "Oldest Added" },
];

export const PRIORITY_STYLES = {
  High: {
    badge: "bg-rose-50 text-rose-700 border-rose-200",
    dot: "bg-rose-500",
    bar: "bg-rose-500",
  },
  Medium: {
    badge: "bg-amber-50 text-amber-700 border-amber-200",
    dot: "bg-amber-500",
    bar: "bg-amber-500",
  },
  Low: {
    badge: "bg-sky-50 text-sky-700 border-sky-200",
    dot: "bg-sky-500",
    bar: "bg-sky-500",
  },
};

export const STATUS_STYLES = {
  Completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Pending: "bg-slate-100 text-slate-700 border-slate-200",
  Overdue: "bg-rose-50 text-rose-700 border-rose-200",
};

/**
 * Converts an ISO date string or Date into YYYY-MM-DD for HTML date inputs.
 */
export function toDateInputValue(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Returns today's date as YYYY-MM-DD in local time (used as default in form).
 */
export function getTodayInputValue() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Formats an ISO UTC-normalized due date into a readable label (e.g., "Dec 24, 2026").
 */
export function formatDueDate(value) {
  if (!value) return "No due date";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Invalid date";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

/**
 * Computes day difference between a UTC-normalized due date and local today.
 */
function getDaysFromToday(dueDateValue) {
  if (!dueDateValue) return null;
  const due = new Date(dueDateValue);
  if (Number.isNaN(due.getTime())) return null;

  const now = new Date();
  const todayUTC = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const dueUTC = Date.UTC(
    due.getUTCFullYear(),
    due.getUTCMonth(),
    due.getUTCDate()
  );
  return Math.round((dueUTC - todayUTC) / (1000 * 60 * 60 * 24));
}

/**
 * Returns a student-friendly relative due label and visual tone.
 */
export function getDueMeta(task) {
  const diffDays = getDaysFromToday(task.dueDate);
  if (diffDays === null) {
    return { label: "No date", tone: "text-slate-500" };
  }

  if (task.status === "Completed") {
    return { label: "Completed", tone: "text-emerald-600" };
  }

  if (diffDays < 0) {
    const overdueDays = Math.abs(diffDays);
    return {
      label:
        overdueDays === 1
          ? "1 day overdue"
          : `${overdueDays} days overdue`,
      tone: "text-rose-600 font-medium",
    };
  }

  if (diffDays === 0) {
    return { label: "Due today", tone: "text-amber-600 font-medium" };
  }

  if (diffDays === 1) {
    return { label: "Due tomorrow", tone: "text-amber-600" };
  }

  if (diffDays <= 7) {
    return { label: `In ${diffDays} days`, tone: "text-indigo-600" };
  }

  return { label: `In ${diffDays} days`, tone: "text-slate-500" };
}
