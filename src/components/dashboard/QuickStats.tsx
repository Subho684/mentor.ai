import { ClipboardList, CheckCircle2, Clock, Flame } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAssignments } from "@/hooks/useAssignments";
import { useStudySessions } from "@/hooks/useStudySessions";

export function QuickStats() {
  const { data: assignments, isLoading: loadingAssignments } = useAssignments();
  const { data: sessions, isLoading: loadingSessions } = useStudySessions();

  const pendingTasks = assignments?.filter((a) => !a.completed).length || 0;
  const completedTasks = assignments?.filter((a) => a.completed).length || 0;
  
  const focusSessions = sessions?.filter((s) => s.session_type === "focus") || [];
  const totalMinutes = focusSessions.reduce((acc, s) => acc + s.duration_minutes, 0);
  const studyHours = (totalMinutes / 60).toFixed(1);

  const stats = [
    {
      label: "Tasks Due",
      value: loadingAssignments ? "-" : pendingTasks.toString(),
      icon: ClipboardList,
      gradient: "gradient-primary",
      textColor: "text-primary-foreground",
    },
    {
      label: "Completed",
      value: loadingAssignments ? "-" : completedTasks.toString(),
      icon: CheckCircle2,
      gradient: "gradient-success",
      textColor: "text-success-foreground",
    },
    {
      label: "Study Time",
      value: loadingSessions ? "-" : `${studyHours}h`,
      icon: Clock,
      gradient: "gradient-accent",
      textColor: "text-accent-foreground",
    },
    {
      label: "Sessions",
      value: loadingSessions ? "-" : focusSessions.length.toString(),
      icon: Flame,
      gradient: "bg-warning",
      textColor: "text-warning-foreground",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3">
      {stats.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <div
            key={stat.label}
            className={cn(
              "relative overflow-hidden rounded-2xl p-4 shadow-card animate-slide-up",
              stat.gradient
            )}
            style={{ animationDelay: `${index * 0.05}s` }}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className={cn("text-xs font-medium opacity-80", stat.textColor)}>
                  {stat.label}
                </p>
                <p className={cn("text-2xl font-bold mt-1", stat.textColor)}>
                  {stat.value}
                </p>
              </div>
              <div className={cn("p-2 rounded-xl bg-white/20", stat.textColor)}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
