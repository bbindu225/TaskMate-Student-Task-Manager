import { useState, useEffect, useCallback, useRef } from "react";
import { Menu, Plus, RefreshCw, AlertCircle, Loader2 } from "lucide-react";
import Sidebar from "./components/Sidebar";
import DashboardView from "./components/DashboardView";
import TaskFilters from "./components/TaskFilters";
import TaskCard from "./components/TaskCard";
import TaskFormModal from "./components/TaskFormModal";
import ConfirmModal from "./components/ConfirmModal";
import EmptyState from "./components/EmptyState";
import Toast from "./components/Toast";
import AuthPage from "./components/AuthPage";
import {
  checkHealth,
  fetchTaskStats,
  fetchTasks,
  createTask,
  updateTask,
  toggleTaskStatus,
  deleteTask,
} from "./services/taskApi";
import {
  getStoredToken,
  setStoredToken,
  clearStoredToken,
  fetchCurrentUser,
} from "./services/authApi";

const DEFAULT_FILTERS = {
  search: "",
  priority: "all",
  status: "all",
  sort: "dueDate_asc",
};

const VIEW_HEADERS = {
  dashboard: {
    title: "Dashboard",
    subtitle: "Overview of your assignments, exams, and upcoming deadlines.",
  },
  tasks: {
    title: "All Tasks",
    subtitle: "Search, filter, update, and manage all your academic tasks.",
  },
  overdue: {
    title: "Overdue Tasks",
    subtitle: "Pending tasks past their due date that need immediate focus.",
  },
  completed: {
    title: "Completed Tasks",
    subtitle: "Finished coursework and assignments saved in MongoDB.",
  },
};

export default function App() {
  const [user, setUser] = useState(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  const [activeView, setActiveView] = useState("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [health, setHealth] = useState({ online: false, database: "connecting" });
  const [stats, setStats] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [loadError, setLoadError] = useState(null);
  const [updatingTaskId, setUpdatingTaskId] = useState(null);

  // Add/Edit modal state
  const [formModal, setFormModal] = useState({
    isOpen: false,
    mode: "create",
    task: null,
  });
  const [isSubmittingForm, setIsSubmittingForm] = useState(false);
  const [formServerError, setFormServerError] = useState(null);
  const [formServerFieldErrors, setFormServerFieldErrors] = useState(null);

  // Delete confirmation modal state
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Toast feedback state
  const [toast, setToast] = useState(null);
  const showToast = useCallback((type, message) => {
    setToast({ id: Date.now(), type, message });
  }, []);

  const handleLogout = useCallback(
    (message = "You have been logged out.") => {
      clearStoredToken();
      setUser(null);
      setStats(null);
      setTasks([]);
      setFilters(DEFAULT_FILTERS);
      setDebouncedSearch("");
      setActiveView("dashboard");
      setLoadError(null);
      setFormModal({ isOpen: false, mode: "create", task: null });
      setDeleteTarget(null);
      if (message) {
        showToast("success", message);
      }
    },
    [showToast]
  );

  const handleAuthSuccess = useCallback(
    (token, authenticatedUser, message) => {
      setStoredToken(token);
      setUser(authenticatedUser);
      setActiveView("dashboard");
      setFilters(DEFAULT_FILTERS);
      setDebouncedSearch("");
      setLoadError(null);
      showToast("success", message || `Welcome, ${authenticatedUser.name}!`);
    },
    [showToast]
  );

  // Restore existing session on initial page load
  useEffect(() => {
    let isMounted = true;
    const token = getStoredToken();

    if (!token) {
      setIsCheckingAuth(false);
      return undefined;
    }

    fetchCurrentUser(token)
      .then((currentUser) => {
        if (isMounted) {
          setUser(currentUser);
        }
      })
      .catch(() => {
        clearStoredToken();
        if (isMounted) {
          setUser(null);
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsCheckingAuth(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Debounce title search input for smoother API querying
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(filters.search.trim());
    }, 250);
    return () => clearTimeout(timer);
  }, [filters.search]);

  const latestFetchRef = useRef(0);

  const loadData = useCallback(
    async ({ silent = false } = {}) => {
      if (!user) return;
      const requestId = ++latestFetchRef.current;

      if (silent) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setLoadError(null);

      try {
        const healthResult = await checkHealth();
        if (requestId !== latestFetchRef.current) return;
        setHealth(healthResult);

        const taskParams = {
          sort: filters.sort,
        };

        if (debouncedSearch) taskParams.search = debouncedSearch;
        if (filters.priority !== "all") taskParams.priority = filters.priority;

        if (activeView === "overdue") {
          taskParams.overdue = "true";
        } else if (activeView === "completed") {
          taskParams.status = "Completed";
        } else if (activeView === "tasks" && filters.status !== "all") {
          taskParams.status = filters.status;
        }

        const [statsData, tasksData] = await Promise.all([
          fetchTaskStats(),
          activeView === "dashboard" ? Promise.resolve([]) : fetchTasks(taskParams),
        ]);

        if (requestId !== latestFetchRef.current) return;
        setStats(statsData);
        if (activeView !== "dashboard") {
          setTasks(tasksData);
        }
      } catch (error) {
        if (requestId !== latestFetchRef.current) return;
        if (error.status === 401) {
          handleLogout("Session expired. Please log in again.");
          return;
        }
        setLoadError(error.message || "Failed to load data from the server.");
      } finally {
        if (requestId === latestFetchRef.current) {
          setIsLoading(false);
          setIsRefreshing(false);
        }
      }
    },
    [
      user,
      handleLogout,
      activeView,
      debouncedSearch,
      filters.priority,
      filters.status,
      filters.sort,
    ]
  );

  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user, loadData]);

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
  };

  const handleClearFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setDebouncedSearch("");
  };

  const handleViewChange = (viewId) => {
    setActiveView(viewId);
    if (viewId === "dashboard") {
      return;
    }
    setFilters((prev) => ({
      ...prev,
      status: viewId === "completed" ? "Completed" : "all",
    }));
  };

  const handleStatClick = (statId) => {
    if (statId === "total") {
      setFilters({ ...DEFAULT_FILTERS, status: "all" });
      setActiveView("tasks");
    } else if (statId === "completed") {
      setFilters({ ...DEFAULT_FILTERS, status: "Completed" });
      setActiveView("completed");
    } else if (statId === "pending") {
      setFilters({ ...DEFAULT_FILTERS, status: "Pending" });
      setActiveView("tasks");
    } else if (statId === "overdue") {
      setFilters({ ...DEFAULT_FILTERS });
      setActiveView("overdue");
    }
  };

  const openCreateModal = () => {
    setFormServerError(null);
    setFormServerFieldErrors(null);
    setFormModal({ isOpen: true, mode: "create", task: null });
  };

  const openEditModal = (task) => {
    setFormServerError(null);
    setFormServerFieldErrors(null);
    setFormModal({ isOpen: true, mode: "edit", task });
  };

  const closeFormModal = () => {
    if (isSubmittingForm) return;
    setFormModal({ isOpen: false, mode: "create", task: null });
    setFormServerError(null);
    setFormServerFieldErrors(null);
  };

  const handleFormSubmit = async (payload) => {
    setIsSubmittingForm(true);
    setFormServerError(null);
    setFormServerFieldErrors(null);

    try {
      if (formModal.mode === "edit" && formModal.task) {
        const result = await updateTask(formModal.task._id, payload);
        showToast("success", result.message || "Task updated successfully.");
      } else {
        const result = await createTask(payload);
        showToast("success", result.message || "Task created successfully.");
      }

      setFormModal({ isOpen: false, mode: "create", task: null });
      await loadData({ silent: true });
    } catch (error) {
      if (error.status === 401) {
        setFormModal({ isOpen: false, mode: "create", task: null });
        handleLogout("Session expired. Please log in again.");
        return;
      }
      setFormServerError(error.message || "Unable to save task.");
      if (error.fieldErrors) {
        setFormServerFieldErrors(error.fieldErrors);
      }
    } finally {
      setIsSubmittingForm(false);
    }
  };

  const handleToggleStatus = async (task) => {
    setUpdatingTaskId(task._id);
    try {
      const nextStatus = task.status === "Completed" ? "Pending" : "Completed";
      const result = await toggleTaskStatus(task._id, nextStatus);
      showToast("success", result.message || "Task status updated.");
      await loadData({ silent: true });
    } catch (error) {
      if (error.status === 401) {
        handleLogout("Session expired. Please log in again.");
        return;
      }
      showToast("error", error.message || "Could not update task status.");
    } finally {
      setUpdatingTaskId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const result = await deleteTask(deleteTarget._id);
      showToast("success", result.message || "Task deleted successfully.");
      setDeleteTarget(null);
      await loadData({ silent: true });
    } catch (error) {
      if (error.status === 401) {
        setDeleteTarget(null);
        handleLogout("Session expired. Please log in again.");
        return;
      }
      showToast("error", error.message || "Could not delete task.");
    } finally {
      setIsDeleting(false);
    }
  };

  const headerInfo = VIEW_HEADERS[activeView] || VIEW_HEADERS.dashboard;
  const hasFiltersActive = Boolean(
    debouncedSearch ||
      filters.priority !== "all" ||
      (activeView === "tasks" && filters.status !== "all")
  );

  if (isCheckingAuth) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 text-slate-500">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
        <p className="mt-3 text-sm font-medium">Checking your session...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <AuthPage onAuthSuccess={handleAuthSuccess} />
        <Toast toast={toast} onDismiss={() => setToast(null)} />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        user={user}
        onLogout={() => handleLogout("You have been logged out.")}
        activeView={activeView}
        onSelectView={handleViewChange}
        onOpenNewTask={openCreateModal}
        stats={stats}
        health={health}
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      {/* Main Content Area */}
      <div className="lg:pl-64 flex min-h-screen flex-col">
        {/* Sticky Top Header */}
        <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur-sm">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
                aria-label="Open navigation menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <h1 className="truncate text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  {headerInfo.title}
                </h1>
                <p className="hidden text-xs text-slate-500 sm:block">
                  {headerInfo.subtitle}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => loadData({ silent: true })}
                disabled={isRefreshing}
                title="Refresh tasks"
                aria-label="Refresh tasks"
                className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 disabled:opacity-50"
              >
                <RefreshCw
                  className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`}
                />
              </button>

              <button
                type="button"
                onClick={openCreateModal}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 sm:px-4"
              >
                <Plus className="h-4 w-4" />
                <span className="hidden sm:inline">Add Task</span>
              </button>
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {/* Error Banner */}
          {loadError && (
            <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-900 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
                <div>
                  <p className="text-sm font-semibold">
                    Unable to load your tasks
                  </p>
                  <p className="mt-0.5 text-xs text-rose-700">{loadError}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => loadData()}
                className="shrink-0 self-start rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-700 sm:self-auto"
              >
                Retry Connection
              </button>
            </div>
          )}

          {/* Initial Loading Spinner */}
          {isLoading ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200/80 bg-white py-24 text-slate-500">
              <Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
              <p className="mt-3 text-sm font-medium">
                Loading your academic workspace...
              </p>
            </div>
          ) : activeView === "dashboard" ? (
            <DashboardView
              stats={stats}
              onStatClick={handleStatClick}
              onNavigate={handleViewChange}
              onToggleStatus={handleToggleStatus}
              onEditTask={openEditModal}
              onOpenNewTask={openCreateModal}
            />
          ) : (
            <div className="space-y-5">
              <TaskFilters
                filters={filters}
                onChange={handleFilterChange}
                onClear={handleClearFilters}
                hideStatusFilter={activeView === "overdue" || activeView === "completed"}
                totalResults={tasks.length}
              />

              {tasks.length === 0 ? (
                hasFiltersActive ? (
                  <EmptyState
                    title="No matching tasks found"
                    description="Try adjusting your search query or clearing your active filters."
                    actionLabel="Clear Filters"
                    actionVariant="secondary"
                    onAction={handleClearFilters}
                  />
                ) : activeView === "overdue" ? (
                  <EmptyState
                    title="No overdue tasks"
                    description="You are completely caught up on all your deadlines. Keep up the great work!"
                    actionLabel="Add New Task"
                    onAction={openCreateModal}
                  />
                ) : activeView === "completed" ? (
                  <EmptyState
                    title="No completed tasks yet"
                    description="Complete a task from your list and it will appear here in your archive."
                    actionLabel="Add New Task"
                    onAction={openCreateModal}
                  />
                ) : (
                  <EmptyState
                    title="No tasks created yet"
                    description="Start organizing your semester by adding your first assignment, lab, or exam."
                    actionLabel="Add New Task"
                    onAction={openCreateModal}
                  />
                )
              ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {tasks.map((task) => (
                    <TaskCard
                      key={task._id}
                      task={task}
                      onToggleStatus={handleToggleStatus}
                      onEdit={openEditModal}
                      onDelete={setDeleteTarget}
                      isUpdating={updatingTaskId === task._id}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </main>

        {/* Minimal Footer */}
        <footer className="border-t border-slate-200/70 bg-white px-4 py-4 text-center text-xs text-slate-500 sm:px-6 lg:px-8">
          TaskMate – Student Task Manager · Built with MongoDB, Express, React &
          Node.js
        </footer>
      </div>

      {/* Add / Edit Task Modal */}
      <TaskFormModal
        isOpen={formModal.isOpen}
        mode={formModal.mode}
        task={formModal.task}
        isSubmitting={isSubmittingForm}
        serverError={formServerError}
        serverFieldErrors={formServerFieldErrors}
        onClose={closeFormModal}
        onSubmit={handleFormSubmit}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Task"
        message={
          deleteTarget
            ? `Are you sure you want to permanently delete "${deleteTarget.title}"? This action cannot be undone.`
            : ""
        }
        isLoading={isDeleting}
        onCancel={() => !isDeleting && setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />

      {/* Toast Notification */}
      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
