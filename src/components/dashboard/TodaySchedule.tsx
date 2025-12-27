import { ChevronRight, Clock, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useSchedule } from "@/hooks/useSchedule";

export function TodaySchedule() {
  const { data: schedule, isLoading } = useSchedule(new Date());

  if (isLoading) {
    return (
      <section className="space-y-4 animate-slide-up" style={{ animationDelay: "0.2s" }}>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-foreground">Today's Schedule</h2>
        </div>
        <div className="flex items-center justify-center py-8">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      </section>
    );
  }

  const now = new Date();
  const currentTime = `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}`;

  return (
    <section className="space-y-4 animate-slide-up" style={{ animationDelay: "0.2s" }}>
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-foreground">Today's Schedule</h2>
        <Link
          to="/schedule"
          className="flex items-center gap-1 text-sm font-medium text-primary hover:text-primary/80 transition-colors"
        >
          Full schedule
          <ChevronRight className="w-4 h-4" />
        </Link>
      </div>

      {schedule && schedule.length > 0 ? (
        <div className="relative">
          {/* Timeline line */}
          <div className="absolute left-[22px] top-3 bottom-3 w-0.5 bg-border" />

          <div className="space-y-3">
            {schedule.slice(0, 4).map((item, index) => {
              const isCurrent = item.start_time <= currentTime && currentTime <= item.end_time;

              return (
                <div
                  key={item.id}
                  className={cn(
                    "flex items-start gap-4 p-3 pl-0 animate-slide-up",
                    isCurrent && "relative"
                  )}
                  style={{ animationDelay: `${0.2 + index * 0.05}s` }}
                >
                  {/* Timeline dot */}
                  <div className="relative z-10 flex items-center justify-center w-11 shrink-0">
                    <div
                      className={cn(
                        "w-3 h-3 rounded-full border-2",
                        isCurrent
                          ? "border-primary bg-primary shadow-glow animate-pulse-soft"
                          : "border-muted-foreground/30 bg-background"
                      )}
                    />
                  </div>

                  <div
                    className={cn(
                      "flex-1 p-3 rounded-xl border transition-all duration-200",
                      isCurrent
                        ? "bg-primary/5 border-primary/20 shadow-sm"
                        : "bg-card border-border/50 hover:bg-secondary/50"
                    )}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span
                        className={cn(
                          "font-semibold",
                          isCurrent ? "text-primary" : "text-foreground"
                        )}
                      >
                        {item.subject}
                      </span>
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Clock className="w-3 h-3" />
                        <span className="text-xs font-medium">
                          {item.start_time.slice(0, 5)}
                        </span>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground">{item.location || "No location"}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="text-center py-8 text-muted-foreground">
          <p>No classes scheduled today</p>
          <Link to="/schedule" className="text-primary text-sm hover:underline">
            Add a class
          </Link>
        </div>
      )}
    </section>
  );
}
