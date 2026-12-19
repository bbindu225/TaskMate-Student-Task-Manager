import {
  Calendar,
  CheckCircle2,
  Circle,
  Pencil,
  Trash2,
  AlertTriangle,
} from "lucide-react";
import {
  PRIORITY_STYLES,
  STATUS_STYLES,
  formatDueDate,
  getDueMeta,
} from "../utils/taskHelpers";

export default function TaskCard({
  task,
  onToggleStatus,
  onEdit,
  onDelete,
  isUpdating = false,
}) {
  const isCompleted = task.status === "Completed";
  const isOverdue = Boolean(task.isOverdue) && !isCompleted;
  const priorityStyle = PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.Medium;
  const statusKey = isCompleted ? "Completed" : isOverdue ? "Overdue" : "Pending";
  const statusLabel = isCompleted ? "Completed" : isOverdue ? "Overdue" : "Pending";
  const dueMeta = getDueMeta(task);

  return (
    <article
      className={`group flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-xs transition-all hover:shadow-sm ${
        isOverdue
          ? "border-rose-200 hover:border-rose-300"
          : isCompleted
          ? "border-slate-200/70 bg-slate-50/40"
          : "border-slate-200/80 hover:border-indigo-200"
      }`}
    >
      {/* Top Row: Badges */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${priorityStyle.badge}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${priorityStyle.dot}`} />
            {task.priority} Priority
          </span>

          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_STYLES[statusKey]}`}
          >
            {isOverdue && <AlertTriangle className="h-3 w-3" />}
            {statusLabel}
          </span>
        </div>

        {/* Title & Toggle Check */}
        <div className="mt-3.5 flex items-start gap-3">
          <button
            type="button"
            onClick={() => onToggleStatus(task)}
            disabled={isUpdating}
            title={
              isCompleted ? "Mark task as pending" : "Mark task as completed"
            }
            aria-label={
              isCompleted
                ? `Mark "${task.title}" as pending`
                : `Mark "${task.title}" as completed`
            }
            className={`mt-0.5 shrink-0 rounded-full transition-colors disabled:opacity-50 ${
              isCompleted
                ? "text-emerald-600 hover:text-emerald-700"
                : "text-slate-300 hover:text-indigo-600"
            }`}
          >
            {isCompleted ? (
              <CheckCircle2 className="h-5 w-5" />
            ) : (
              <Circle className="h-5 w-5" />
            )}
          </button>

          <div className="min-w-0 flex-1">
            <h3
              className={`text-base font-semibold leading-snug break-words ${
                isCompleted ? "text-slate-400 line-through" : "text-slate-900"
              }`}
            >
              {task.title}
            </h3>

            {task.description ? (
              <p
                className={`mt-1.5 text-sm leading-relaxed line-clamp-2 break-words ${
                  isCompleted ? "text-slate-400" : "text-slate-600"
                }`}
              >
                {task.description}
              </p>
            ) : (
              <p className="mt-1.5 text-xs italic text-slate-400">
                No description provided
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Footer: Due Date & Actions */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3.5">
        <div className="flex flex-col">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            {formatDueDate(task.dueDate)}
          </span>
          <span className={`mt-0.5 pl-5 text-[11px] ${dueMeta.tone}`}>
            {dueMeta.label}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onToggleStatus(task)}
            disabled={isUpdating}
            className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors disabled:opacity-50 ${
              isCompleted
                ? "bg-slate-100 text-slate-700 hover:bg-slate-200"
                : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
            }`}
          >
            {isCompleted ? "Reopen" : "Complete"}
          </button>

          <button
            type="button"
            onClick={() => onEdit(task)}
            aria-label={`Edit "${task.title}"`}
            title="Edit task"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-indigo-50 hover:text-indigo-600"
          >
            <Pencil className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => onDelete(task)}
            aria-label={`Delete "${task.title}"`}
            title="Delete task"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </article>
  );
}
