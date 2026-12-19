import { useState, useEffect } from "react";
import { X, Loader2, AlertCircle } from "lucide-react";
import {
  PRIORITY_OPTIONS,
  STATUS_OPTIONS,
  toDateInputValue,
  getTodayInputValue,
} from "../utils/taskHelpers";

const INITIAL_FORM = {
  title: "",
  description: "",
  priority: "Medium",
  dueDate: "",
  status: "Pending",
};

export default function TaskFormModal({
  isOpen,
  mode = "create",
  task = null,
  isSubmitting = false,
  serverError = null,
  serverFieldErrors = null,
  onClose,
  onSubmit,
}) {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isOpen) return;

    if (mode === "edit" && task) {
      setFormData({
        title: task.title || "",
        description: task.description || "",
        priority: task.priority || "Medium",
        dueDate: toDateInputValue(task.dueDate),
        status: task.status || "Pending",
      });
    } else {
      setFormData({
        ...INITIAL_FORM,
        dueDate: getTodayInputValue(),
      });
    }
    setErrors({});
  }, [isOpen, mode, task]);

  useEffect(() => {
    if (serverFieldErrors) {
      setErrors((prev) => ({ ...prev, ...serverFieldErrors }));
    }
  }, [serverFieldErrors]);

  if (!isOpen) return null;

  const validate = () => {
    const nextErrors = {};
    const title = formData.title.trim();
    const description = formData.description.trim();

    if (!title) {
      nextErrors.title = "Task title is required and cannot be empty.";
    } else if (title.length > 120) {
      nextErrors.title = "Task title must be 120 characters or fewer.";
    }

    if (description.length > 1000) {
      nextErrors.description =
        "Description must be 1000 characters or fewer.";
    }

    if (!formData.dueDate) {
      nextErrors.dueDate = "Due date is required.";
    }

    if (!PRIORITY_OPTIONS.includes(formData.priority)) {
      nextErrors.priority = "Please choose a valid priority.";
    }

    if (!STATUS_OPTIONS.includes(formData.status)) {
      nextErrors.status = "Please choose a valid status.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    onSubmit({
      title: formData.title.trim(),
      description: formData.description.trim(),
      priority: formData.priority,
      dueDate: formData.dueDate,
      status: formData.status,
    });
  };

  const isEdit = mode === "edit";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-form-modal-title"
    >
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
        onClick={isSubmitting ? undefined : onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2
              id="task-form-modal-title"
              className="text-lg font-bold text-slate-900"
            >
              {isEdit ? "Edit Task" : "Add New Task"}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {isEdit
                ? "Update your academic task details below."
                : "Create an assignment, exam prep item, or deadline."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="p-6 space-y-4">
          {serverError && (
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <span>{serverError}</span>
            </div>
          )}

          {/* Task Title */}
          <div>
            <label
              htmlFor="task-title"
              className="mb-1.5 flex items-center justify-between text-sm font-semibold text-slate-700"
            >
              <span>
                Task Title <span className="text-rose-500">*</span>
              </span>
              <span className="text-xs font-normal text-slate-400">
                {formData.title.length}/120
              </span>
            </label>
            <input
              id="task-title"
              type="text"
              maxLength={120}
              value={formData.title}
              onChange={(e) => handleChange("title", e.target.value)}
              placeholder="e.g., Complete DBMS Normalization Assignment"
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition-colors focus:outline-none focus:ring-2 ${
                errors.title
                  ? "border-rose-300 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-500/20"
                  : "border-slate-200 bg-white focus:border-indigo-500 focus:ring-indigo-500/20"
              }`}
            />
            {errors.title && (
              <p className="mt-1 text-xs font-medium text-rose-600">
                {errors.title}
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="task-description"
              className="mb-1.5 flex items-center justify-between text-sm font-semibold text-slate-700"
            >
              <span>Description</span>
              <span className="text-xs font-normal text-slate-400">
                {formData.description.length}/1000
              </span>
            </label>
            <textarea
              id="task-description"
              rows={3}
              maxLength={1000}
              value={formData.description}
              onChange={(e) => handleChange("description", e.target.value)}
              placeholder="Add notes, chapters to revise, or submission guidelines..."
              className={`w-full resize-none rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition-colors focus:outline-none focus:ring-2 ${
                errors.description
                  ? "border-rose-300 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-500/20"
                  : "border-slate-200 bg-white focus:border-indigo-500 focus:ring-indigo-500/20"
              }`}
            />
            {errors.description && (
              <p className="mt-1 text-xs font-medium text-rose-600">
                {errors.description}
              </p>
            )}
          </div>

          {/* Priority, Due Date & Status */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="task-priority"
                className="mb-1.5 block text-sm font-semibold text-slate-700"
              >
                Priority <span className="text-rose-500">*</span>
              </label>
              <select
                id="task-priority"
                value={formData.priority}
                onChange={(e) => handleChange("priority", e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                {PRIORITY_OPTIONS.map((priority) => (
                  <option key={priority} value={priority}>
                    {priority}
                  </option>
                ))}
              </select>
              {errors.priority && (
                <p className="mt-1 text-xs font-medium text-rose-600">
                  {errors.priority}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="task-dueDate"
                className="mb-1.5 block text-sm font-semibold text-slate-700"
              >
                Due Date <span className="text-rose-500">*</span>
              </label>
              <input
                id="task-dueDate"
                type="date"
                value={formData.dueDate}
                onChange={(e) => handleChange("dueDate", e.target.value)}
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                  errors.dueDate
                    ? "border-rose-300 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-500/20"
                    : "border-slate-200 bg-white focus:border-indigo-500 focus:ring-indigo-500/20"
                }`}
              />
              {errors.dueDate && (
                <p className="mt-1 text-xs font-medium text-rose-600">
                  {errors.dueDate}
                </p>
              )}
            </div>
          </div>

          {isEdit && (
            <div>
              <label
                htmlFor="task-status"
                className="mb-1.5 block text-sm font-semibold text-slate-700"
              >
                Status
              </label>
              <select
                id="task-status"
                value={formData.status}
                onChange={(e) => handleChange("status", e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                {STATUS_OPTIONS.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Modal Footer Buttons */}
          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4 mt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition-colors disabled:opacity-60"
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {isEdit ? "Save Changes" : "Create Task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
