import { ChevronRight, BookOpen, Calculator, FlaskConical, Globe, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Link } from "react-router-dom";
import { useAssignments } from "@/hooks/useAssignments";
import { format, isToday, isTomorrow, parseISO } from "date-fns";

const subjects = [
  { name: "Mathematics", icon: Calculator, color: "bg-primary/10 text-primary" },
  { name: "Science", icon: FlaskConical, color: "bg-success/10 text-success" },
  { name: "English", icon: BookOpen, color: "bg-accent/10 text-accent" },
  { name: "Geography", icon: Globe, color: "bg-warning/10 text-warning" },
];

const priorityColors = {
  high: "bg-destructive/10 text-destructive border-destructive/30",
  medium: "bg-warning/10 text-warning border-warning/30",
  low: "bg-success/10 text-success border-success/30",
};

const getSubjectIcon = (subjectName: string) => {
  const subject = subjects.find((s) => 
    subjectName.toLowerCase().includes(s.name.toLowerCase())
  );
  return subject || { icon: BookOpen, color: "bg-secondary text-secondary-foreground" };
};

const formatDueDate = (dateStr: string) => {
  const date = parseISO(dateStr);
  if (isToday(date)) return "Today";
  if (isTomorrow(date)) return "Tomorrow";
  return format(date, "MMM d");
};

export function UpcomingTasks() {
  const { data: assignments, isLoading } = useAssignments();

  const upcomingTasks = assignments
    ?.filter((a) => !a.completed)
    .slice(0, 3) || [];

  if (isLoading) {
    return (
      <section className="space-y-4 animate-slide-up" style={{ animationDelay: "0.1s" }}>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-foreground">Upcoming Tasks</h2>
        </div>
        <div className="flex items-center justify-center py-8">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-4 animate-slide-up" style={{ animationDelay: "0.1s" }}>
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-foreground">Upcoming Tasks</h2>
        <Link
          to="/assignments"
          className="flex items-center gap-1 text-sm font-medium text-primary hover:text-primary/80 transition-colors"
        >
          View all
          <ChevronRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="space-y-3">
        {upcomingTasks.length > 0 ? (
          upcomingTasks.map((task, index) => {
            const { icon: Icon, color } = getSubjectIcon(task.subject);

            return (
              <div
                key={task.id}
                className="flex items-center gap-4 p-4 bg-card rounded-2xl shadow-card border border-border/50 hover:shadow-md transition-all duration-200 cursor-pointer animate-slide-up"
                style={{ animationDelay: `${0.1 + index * 0.05}s` }}
              >
                <div className={cn("p-3 rounded-xl", color)}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-foreground truncate">{task.title}</h3>
                  <p className="text-sm text-muted-foreground">{task.subject}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span
                    className={cn(
                      "text-xs font-medium px-2 py-0.5 rounded-full border",
                      priorityColors[task.priority]
                    )}
                  >
                    {task.priority}
                  </span>
                  <span className="text-xs text-muted-foreground">{formatDueDate(task.due_date)}</span>
                </div>
              </div>
            );
          })
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            <p>No upcoming tasks</p>
            <Link to="/assignments" className="text-primary text-sm hover:underline">
              Add your first task
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
