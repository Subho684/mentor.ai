import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { PageLayout } from "@/components/layout/PageLayout";
import { Button } from "@/components/ui/button";
import { Plus, CheckCircle2, Circle, Trash2, BookOpen, Calculator, FlaskConical, Globe, Loader2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { useAssignments, useCreateAssignment, useUpdateAssignment, useDeleteAssignment } from "@/hooks/useAssignments";
import { useToast } from "@/hooks/use-toast";
import { format, parseISO } from "date-fns";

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

const Assignments = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const { data: assignments, isLoading } = useAssignments();
  const createAssignment = useCreateAssignment();
  const updateAssignment = useUpdateAssignment();
  const deleteAssignment = useDeleteAssignment();

  const [filter, setFilter] = useState<"all" | "pending" | "completed">("all");
  const [showForm, setShowForm] = useState(false);
  const [newTask, setNewTask] = useState({
    title: "",
    subject: "Mathematics",
    due_date: format(new Date(), "yyyy-MM-dd"),
    priority: "medium" as "high" | "medium" | "low",
  });

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth");
    }
  }, [user, authLoading, navigate]);

  const toggleTask = async (id: string, completed: boolean) => {
    try {
      await updateAssignment.mutateAsync({ id, completed: !completed });
    } catch {
      toast({ variant: "destructive", title: "Failed to update task" });
    }
  };

  const handleDeleteTask = async (id: string) => {
    try {
      await deleteAssignment.mutateAsync(id);
      toast({ title: "Task deleted" });
    } catch {
      toast({ variant: "destructive", title: "Failed to delete task" });
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.title.trim()) return;

    try {
      await createAssignment.mutateAsync(newTask);
      setNewTask({
        title: "",
        subject: "Mathematics",
        due_date: format(new Date(), "yyyy-MM-dd"),
        priority: "medium",
      });
      setShowForm(false);
      toast({ title: "Task created!" });
    } catch {
      toast({ variant: "destructive", title: "Failed to create task" });
    }
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const filteredTasks = (assignments || []).filter((task) => {
    if (filter === "pending") return !task.completed;
    if (filter === "completed") return task.completed;
    return true;
  });

  const pendingCount = assignments?.filter((t) => !t.completed).length || 0;
  const completedCount = assignments?.filter((t) => t.completed).length || 0;

  return (
    <PageLayout title="Assignments">
      {/* Filter tabs */}
      <div className="flex gap-2 mb-6 animate-slide-up">
        {[
          { key: "all", label: "All", count: assignments?.length || 0 },
          { key: "pending", label: "Pending", count: pendingCount },
          { key: "completed", label: "Done", count: completedCount },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key as typeof filter)}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200",
              filter === tab.key
                ? "gradient-primary text-primary-foreground shadow-glow"
                : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
            )}
          >
            {tab.label}
            <span
              className={cn(
                "px-1.5 py-0.5 rounded-md text-xs",
                filter === tab.key ? "bg-white/20" : "bg-muted"
              )}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Task list */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="space-y-3">
          {filteredTasks.map((task, index) => {
            const { icon: Icon, color } = getSubjectIcon(task.subject);

            return (
              <div
                key={task.id}
                className={cn(
                  "flex items-center gap-4 p-4 bg-card rounded-2xl shadow-card border border-border/50 transition-all duration-200 animate-slide-up",
                  task.completed && "opacity-60"
                )}
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <button
                  onClick={() => toggleTask(task.id, task.completed)}
                  className="shrink-0 transition-transform hover:scale-110"
                >
                  {task.completed ? (
                    <CheckCircle2 className="w-6 h-6 text-success" />
                  ) : (
                    <Circle className="w-6 h-6 text-muted-foreground hover:text-primary" />
                  )}
                </button>

                <div className={cn("p-2 rounded-xl shrink-0", color)}>
                  <Icon className="w-4 h-4" />
                </div>

                <div className="flex-1 min-w-0">
                  <h3
                    className={cn(
                      "font-semibold truncate transition-all",
                      task.completed ? "line-through text-muted-foreground" : "text-foreground"
                    )}
                  >
                    {task.title}
                  </h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-muted-foreground">{task.subject}</span>
                    <span className="text-xs text-muted-foreground">•</span>
                    <span className="text-xs text-muted-foreground">
                      {format(parseISO(task.due_date), "MMM d")}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "text-xs font-medium px-2 py-0.5 rounded-full border",
                      priorityColors[task.priority]
                    )}
                  >
                    {task.priority}
                  </span>
                  <button
                    onClick={() => handleDeleteTask(task.id)}
                    className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {!isLoading && filteredTasks.length === 0 && (
        <div className="text-center py-12 animate-fade-in">
          <CheckCircle2 className="w-16 h-16 mx-auto text-success/30 mb-4" />
          <p className="text-muted-foreground">
            {filter === "completed" ? "No completed tasks yet" : "All caught up! 🎉"}
          </p>
        </div>
      )}

      {/* Add Task Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
          <div className="bg-card rounded-3xl p-6 w-full max-w-md shadow-lg border border-border/50 animate-slide-up">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-foreground">New Assignment</h2>
              <button
                onClick={() => setShowForm(false)}
                className="p-2 rounded-lg hover:bg-secondary transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Title</label>
                <input
                  type="text"
                  value={newTask.title}
                  onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                  placeholder="Assignment title"
                  className="w-full px-4 py-3 bg-secondary border border-border/50 rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Subject</label>
                <select
                  value={newTask.subject}
                  onChange={(e) => setNewTask({ ...newTask, subject: e.target.value })}
                  className="w-full px-4 py-3 bg-secondary border border-border/50 rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                >
                  {subjects.map((s) => (
                    <option key={s.name} value={s.name}>{s.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Due Date</label>
                <input
                  type="date"
                  value={newTask.due_date}
                  onChange={(e) => setNewTask({ ...newTask, due_date: e.target.value })}
                  className="w-full px-4 py-3 bg-secondary border border-border/50 rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Priority</label>
                <div className="flex gap-2">
                  {(["low", "medium", "high"] as const).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setNewTask({ ...newTask, priority: p })}
                      className={cn(
                        "flex-1 py-2 rounded-xl text-sm font-medium border transition-all",
                        newTask.priority === p
                          ? priorityColors[p]
                          : "border-border bg-secondary text-secondary-foreground hover:bg-secondary/80"
                      )}
                    >
                      {p.charAt(0).toUpperCase() + p.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              <Button
                type="submit"
                className="w-full mt-4"
                disabled={createAssignment.isPending}
              >
                {createAssignment.isPending ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  "Create Assignment"
                )}
              </Button>
            </form>
          </div>
        </div>
      )}

      {/* FAB */}
      <Button
        size="lg"
        className="fixed bottom-24 right-4 w-14 h-14 rounded-full shadow-glow"
        onClick={() => setShowForm(true)}
      >
        <Plus className="w-6 h-6" />
      </Button>
    </PageLayout>
  );
};

export default Assignments;
