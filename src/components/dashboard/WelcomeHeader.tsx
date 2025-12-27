import { Sparkles, LogOut } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { useAssignments } from "@/hooks/useAssignments";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

export function WelcomeHeader() {
  const { user, signOut } = useAuth();
  const { data: profile } = useProfile();
  const { data: assignments } = useAssignments();
  const navigate = useNavigate();

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  const pendingTasks = assignments?.filter((a) => !a.completed).length || 0;
  const displayName = profile?.full_name || user?.email?.split("@")[0] || "Student";

  const handleSignOut = async () => {
    await signOut();
    navigate("/auth");
  };

  return (
    <div className="relative overflow-hidden rounded-3xl gradient-hero p-6 mb-6 animate-scale-in">
      {/* Decorative elements */}
      <div className="absolute top-0 right-0 w-32 h-32 gradient-primary opacity-10 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-24 h-24 gradient-accent opacity-10 rounded-full blur-2xl" />

      <div className="relative z-10">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary animate-pulse-soft" />
            <span className="text-sm font-medium text-primary">StudyBuddy</span>
          </div>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={handleSignOut}
            className="text-muted-foreground hover:text-foreground"
          >
            <LogOut className="w-4 h-4" />
          </Button>
        </div>
        <h1 className="text-2xl font-bold text-foreground mb-1">
          {greeting}, {displayName}! 👋
        </h1>
        <p className="text-muted-foreground">
          {pendingTasks > 0 ? (
            <>
              You have <span className="font-semibold text-accent">{pendingTasks} task{pendingTasks !== 1 ? "s" : ""}</span> pending.
              Let's stay on track!
            </>
          ) : (
            <>All caught up! Great job! 🎉</>
          )}
        </p>
      </div>
    </div>
  );
}
