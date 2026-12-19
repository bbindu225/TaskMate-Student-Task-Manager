import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Circle,
  ListChecks,
  TrendingUp,
} from "lucide-react";
import StatsCards from "./StatsCards";
import EmptyState from "./EmptyState";
import {
  PRIORITY_STYLES,
  formatDueDate,
  getDueMeta,
} from "../utils/taskHelpers";

function MiniTaskRow({ task, onToggleStatus, onEdit, isOverdueList = false }) {
  const dueMeta = getDueMeta(task);
  const priorityStyle = PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.Medium;

  return (
    <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/60 px-3.5 py-3 transition-colors hover:border-slate-200 hover:bg-white">
      <button
        type="button"
        onClick={() => onToggleStatus(task)}
        title="Mark task as completed"
        aria-label={`Mark "${task.title}" as completed`}
        className="shrink-0 text-slate-300 transition-colors hover:text-emerald-600"
      >
        <Circle className="h-5 w-5" />
      </button>

      <button
        type="button"
        onClick={() => onEdit(task)}
        className="min-w-0 flex-1 text-left"
      >
        <p className="truncate text-sm font-semibold text-slate-900">
          {task.title}
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
          <span className={isOverdueList ? "font-medium text-rose-600" : dueMeta.tone}>
            {formatDueDate(task.dueDate)} ({dueMeta.label})
          </span>
        </div>
      </button>

      <span
        className={`hidden sm:inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${priorityStyle.badge}`}
      >
        <span className={`h-1.5 w-1.5 rounded-full ${priorityStyle.dot}`} />
        {task.priority}
      </span>
    </div>
  );
}

export default function DashboardView({
  stats,
  onStatClick,
  onNavigate,
  onToggleStatus,
  onEditTask,
  onOpenNewTask,
}) {
  const total = stats?.total ?? 0;
  const byPriority = stats?.byPriority || {
    High: { total: 0, pending: 0, completed: 0 },
    Medium: { total: 0, pending: 0, completed: 0 },
    Low: { total: 0, pending: 0, completed: 0 },
  };
  const byTitle = stats?.byTitle || [];
  const upcomingTasks = stats?.upcomingTasks || [];
  const overdueTasks = stats?.overdueTasks || [];

  return (
    <div className="space-y-6">
      {/* KPI Stats Cards */}
      <StatsCards stats={stats} onCardClick={onStatClick} />

      {total === 0 ? (
        <EmptyState
          title="No tasks yet in your academic planner"
          description="Add your first assignment, lab record, or exam deadline to see live statistics and progress tracking powered by MongoDB."
          actionLabel="Add Your First Task"
          onAction={onOpenNewTask}
        />
      ) : (
        <>
          {/* Statistics Overview Row */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {/* Priority Breakdown */}
            <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-indigo-600" />
                  <h2 className="text-base font-bold text-slate-900">
                    Tasks by Priority
                  </h2>
                </div>
                <span className="text-xs font-medium text-slate-500">
                  {stats.completionRate}% overall done
                </span>
              </div>

              <div className="space-y-4">
                {["High", "Medium", "Low"].map((priority) => {
                  const data = byPriority[priority] || {
                    total: 0,
                    pending: 0,
                    completed: 0,
                  };
                  const pct = total > 0 ? Math.round((data.total / total) * 100) : 0;
                  const style = PRIORITY_STYLES[priority];

                  return (
                    <div key={priority}>
                      <div className="flex items-center justify-between text-sm mb-1.5">
                        <span className="flex items-center gap-2 font-medium text-slate-700">
                          <span
                            className={`h-2.5 w-2.5 rounded-full ${style.dot}`}
                          />
                          {priority} Priority
                        </span>
                        <span className="text-xs font-semibold text-slate-600">
                          {data.total} {data.total === 1 ? "task" : "tasks"} ({data.pending} pending)
                        </span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${style.bar}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Title Breakdown */}
            <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <ListChecks className="h-4 w-4 text-indigo-600" />
                  <h2 className="text-base font-bold text-slate-900">
                    Progress by Title
                  </h2>
                </div>
                <span className="text-xs font-medium text-slate-500">
                  {byTitle.length}{" "}
                  {byTitle.length === 1 ? "title" : "titles"}
                </span>
              </div>

              <div className="space-y-3.5 max-h-56 overflow-y-auto pr-1">
                {byTitle.map((item) => (
                  <div key={item.title}>
                    <div className="flex items-center justify-between gap-2 text-sm mb-1">
                      <span className="truncate font-medium text-slate-700">
                        {item.title}
                      </span>
                      <span className="shrink-0 text-xs font-semibold text-slate-500">
                        {item.completed}/{item.total} done ({item.completionRate}%)
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-indigo-600 transition-all duration-300"
                        style={{ width: `${item.completionRate}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Overdue & Upcoming Deadlines Row */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {/* Overdue Alerts */}
            <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <AlertTriangle
                    className={`h-4 w-4 ${
                      overdueTasks.length > 0 ? "text-rose-600" : "text-slate-400"
                    }`}
                  />
                  <h2 className="text-base font-bold text-slate-900">
                    Overdue Tasks
                  </h2>
                </div>
                {overdueTasks.length > 0 && (
                  <button
                    type="button"
                    onClick={() => onNavigate("overdue")}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700"
                  >
                    View all
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {overdueTasks.length === 0 ? (
                <div className="flex items-center gap-3 rounded-xl border border-emerald-100 bg-emerald-50/60 px-4 py-5 text-sm text-emerald-800">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                  <span>
                    Great job! You have no overdue tasks right now.
                  </span>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {overdueTasks.map((task) => (
                    <MiniTaskRow
                      key={task._id}
                      task={task}
                      onToggleStatus={onToggleStatus}
                      onEdit={onEditTask}
                      isOverdueList
                    />
                  ))}
                </div>
              )}
            </section>

            {/* Upcoming Deadlines */}
            <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <CalendarClock className="h-4 w-4 text-indigo-600" />
                  <h2 className="text-base font-bold text-slate-900">
                    Upcoming Deadlines
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate("tasks")}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  All tasks
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              {upcomingTasks.length === 0 ? (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 px-4 py-5 text-sm text-slate-600">
                  <span>No upcoming pending deadlines scheduled.</span>
                  <button
                    type="button"
                    onClick={onOpenNewTask}
                    className="shrink-0 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                  >
                    + Add one
                  </button>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {upcomingTasks.map((task) => (
                    <MiniTaskRow
                      key={task._id}
                      task={task}
                      onToggleStatus={onToggleStatus}
                      onEdit={onEditTask}
                    />
                  ))}
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
