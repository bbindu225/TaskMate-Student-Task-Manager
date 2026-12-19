import { ClipboardList, Plus, RotateCcw } from "lucide-react";

export default function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
  actionVariant = "primary",
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
        <ClipboardList className="h-6 w-6" />
      </div>
      <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm text-slate-500">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className={`mt-5 inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
            actionVariant === "secondary"
              ? "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              : "bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm"
          }`}
        >
          {actionVariant === "secondary" ? (
            <RotateCcw className="h-4 w-4" />
          ) : (
            <Plus className="h-4 w-4" />
          )}
          {actionLabel}
        </button>
      )}
    </div>
  );
}
