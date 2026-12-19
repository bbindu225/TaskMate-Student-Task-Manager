import {
  LayoutDashboard,
  ListTodo,
  AlertTriangle,
  CheckCircle2,
  Plus,
  GraduationCap,
  X,
  Database,
  LogOut,
} from "lucide-react";

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "tasks", label: "All Tasks", icon: ListTodo },
  { id: "overdue", label: "Overdue", icon: AlertTriangle },
  { id: "completed", label: "Completed", icon: CheckCircle2 },
];

export default function Sidebar({
  user,
  onLogout,
  activeView,
  onSelectView,
  onOpenNewTask,
  stats,
  health,
  isOpen,
  onClose,
}) {
  const userInitial = user?.name?.trim()?.charAt(0)?.toUpperCase() || "S";
  const counts = {
    tasks: stats?.total ?? 0,
    overdue: stats?.overdue ?? 0,
    completed: stats?.completed ?? 0,
  };

  const handleNavClick = (viewId) => {
    onSelectView(viewId);
    onClose();
  };

  const statusColor = health.online
    ? "bg-emerald-500"
    : health.database === "connecting"
    ? "bg-amber-500"
    : "bg-rose-500";

  const statusLabel = health.online
    ? "MongoDB Connected"
    : health.database === "unreachable"
    ? "API Offline"
    : "DB Disconnected";

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white border-r border-slate-200">
      {/* Brand header */}
      <div className="flex items-center justify-between px-5 py-5 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight text-slate-900">
              TaskMate
            </h1>
            <p className="text-xs font-medium text-slate-500">
              Student Task Manager
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 lg:hidden"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Primary Add Task Action */}
      <div className="px-4 pt-5 pb-3">
        <button
          type="button"
          onClick={() => {
            onOpenNewTask();
            onClose();
          }}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
        >
          <Plus className="h-4 w-4" />
          Add New Task
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 space-y-1 px-3 py-2" aria-label="Main navigation">
        <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Workspace
        </p>
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeView === id;
          const badgeCount = counts[id];
          const isOverdueBadge = id === "overdue" && badgeCount > 0;

          return (
            <button
              key={id}
              type="button"
              onClick={() => handleNavClick(id)}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-indigo-50 text-indigo-700"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon
                  className={`h-4 w-4 ${
                    isActive
                      ? "text-indigo-600"
                      : id === "overdue" && badgeCount > 0
                      ? "text-rose-500"
                      : "text-slate-400"
                  }`}
                />
                {label}
              </span>

              {badgeCount !== undefined && (
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                    isOverdueBadge
                      ? "bg-rose-100 text-rose-700"
                      : isActive
                      ? "bg-indigo-100 text-indigo-700"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {badgeCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Completion Mini Summary & DB Status Footer */}
      <div className="border-t border-slate-100 p-4 space-y-3">
        <div className="rounded-xl bg-slate-50 p-3 border border-slate-200/70">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-medium text-slate-600">Course Progress</span>
            <span className="font-bold text-indigo-600">
              {stats?.completionRate ?? 0}%
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-indigo-600 transition-all duration-300"
              style={{ width: `${stats?.completionRate ?? 0}%` }}
            />
          </div>
          <p className="mt-1.5 text-[11px] text-slate-500">
            {stats?.completed ?? 0} of {stats?.total ?? 0} tasks completed
          </p>
        </div>

        {user && (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/70 bg-white px-2.5 py-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-xs font-bold text-indigo-700">
                {userInitial}
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-slate-900">
                  {user.name}
                </p>
                <p className="truncate text-[11px] text-slate-500">
                  {user.email}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onLogout}
              title="Log out"
              aria-label="Log out"
              className="shrink-0 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        )}

        <div className="flex items-center gap-2.5 px-2 text-xs text-slate-600">
          <Database className="h-3.5 w-3.5 text-slate-400" />
          <span className={`h-2 w-2 rounded-full ${statusColor}`} />
          <span className="font-medium">{statusLabel}</span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
