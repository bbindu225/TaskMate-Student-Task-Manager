import { ListTodo, CheckCircle2, Clock, AlertTriangle } from "lucide-react";

export default function StatsCards({ stats, onCardClick }) {
  const total = stats?.total ?? 0;
  const completed = stats?.completed ?? 0;
  const pending = stats?.pending ?? 0;
  const overdue = stats?.overdue ?? 0;
  const completionRate = stats?.completionRate ?? 0;

  const cards = [
    {
      id: "total",
      label: "Total Tasks",
      value: total,
      helper: total === 1 ? "1 academic task" : `${total} academic tasks`,
      icon: ListTodo,
      iconBg: "bg-indigo-50 text-indigo-600",
      borderHover: "hover:border-indigo-300",
    },
    {
      id: "completed",
      label: "Completed",
      value: completed,
      helper: `${completionRate}% completion rate`,
      icon: CheckCircle2,
      iconBg: "bg-emerald-50 text-emerald-600",
      borderHover: "hover:border-emerald-300",
    },
    {
      id: "pending",
      label: "Pending",
      value: pending,
      helper: pending === 0 ? "All caught up!" : "Waiting to be done",
      icon: Clock,
      iconBg: "bg-amber-50 text-amber-600",
      borderHover: "hover:border-amber-300",
    },
    {
      id: "overdue",
      label: "Overdue",
      value: overdue,
      helper: overdue === 0 ? "No missed deadlines" : "Needs attention now",
      icon: AlertTriangle,
      iconBg: overdue > 0 ? "bg-rose-50 text-rose-600" : "bg-slate-100 text-slate-500",
      valueTone: overdue > 0 ? "text-rose-600" : "text-slate-900",
      borderHover: overdue > 0 ? "hover:border-rose-300" : "hover:border-slate-300",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <button
            key={card.id}
            type="button"
            onClick={() => onCardClick?.(card.id)}
            className={`group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 text-left shadow-xs transition-all hover:shadow-sm ${card.borderHover}`}
          >
            <div className="flex items-center justify-between w-full">
              <span className="text-sm font-medium text-slate-500">
                {card.label}
              </span>
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-xl ${card.iconBg}`}
              >
                <Icon className="h-4 w-4" />
              </span>
            </div>
            <div className="mt-3">
              <p
                className={`text-3xl font-bold tracking-tight ${
                  card.valueTone || "text-slate-900"
                }`}
              >
                {card.value}
              </p>
              <p className="mt-1 text-xs font-medium text-slate-500">
                {card.helper}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
