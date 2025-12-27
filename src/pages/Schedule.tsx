import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { PageLayout } from "@/components/layout/PageLayout";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Clock, MapPin, Plus, Loader2, X, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { useSchedule, useCreateScheduleEvent, useDeleteScheduleEvent } from "@/hooks/useSchedule";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const colors = [
  { label: "Blue", value: "bg-primary" },
  { label: "Green", value: "bg-success" },
  { label: "Orange", value: "bg-accent" },
  { label: "Yellow", value: "bg-warning" },
];

const Schedule = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showForm, setShowForm] = useState(false);
  const [newEvent, setNewEvent] = useState({
    subject: "",
    location: "",
    event_date: format(new Date(), "yyyy-MM-dd"),
    start_time: "09:00",
    end_time: "10:00",
    color: "bg-primary",
  });

  const { data: schedule, isLoading } = useSchedule(selectedDate);
  const createEvent = useCreateScheduleEvent();
  const deleteEvent = useDeleteScheduleEvent();

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth");
    }
  }, [user, authLoading, navigate]);

  const getWeekDates = () => {
    const week = [];
    const start = new Date(selectedDate);
    start.setDate(start.getDate() - start.getDay());

    for (let i = 0; i < 7; i++) {
      const date = new Date(start);
      date.setDate(start.getDate() + i);
      week.push(date);
    }
    return week;
  };

  const weekDates = getWeekDates();

  const prevWeek = () => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() - 7);
    setSelectedDate(newDate);
  };

  const nextWeek = () => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + 7);
    setSelectedDate(newDate);
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const isSelected = (date: Date) => {
    return date.toDateString() === selectedDate.toDateString();
  };

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEvent.subject.trim()) return;

    try {
      await createEvent.mutateAsync(newEvent);
      setNewEvent({
        subject: "",
        location: "",
        event_date: format(selectedDate, "yyyy-MM-dd"),
        start_time: "09:00",
        end_time: "10:00",
        color: "bg-primary",
      });
      setShowForm(false);
      toast({ title: "Event created!" });
    } catch {
      toast({ variant: "destructive", title: "Failed to create event" });
    }
  };

  const handleDeleteEvent = async (id: string) => {
    try {
      await deleteEvent.mutateAsync(id);
      toast({ title: "Event deleted" });
    } catch {
      toast({ variant: "destructive", title: "Failed to delete event" });
    }
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <PageLayout title="Schedule">
      {/* Week selector */}
      <div className="bg-card rounded-2xl p-4 shadow-card border border-border/50 mb-6 animate-slide-up">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={prevWeek}
            className="p-2 rounded-lg hover:bg-secondary transition-colors"
          >
            <ChevronLeft className="w-5 h-5 text-muted-foreground" />
          </button>
          <span className="font-semibold text-foreground">
            {selectedDate.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
          </span>
          <button
            onClick={nextWeek}
            className="p-2 rounded-lg hover:bg-secondary transition-colors"
          >
            <ChevronRight className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1">
          {weekDates.map((date, index) => (
            <button
              key={index}
              onClick={() => setSelectedDate(date)}
              className={cn(
                "flex flex-col items-center py-2 rounded-xl transition-all duration-200",
                isSelected(date)
                  ? "gradient-primary text-primary-foreground shadow-glow"
                  : isToday(date)
                  ? "bg-primary/10 text-primary"
                  : "hover:bg-secondary"
              )}
            >
              <span className="text-xs font-medium opacity-70">{days[index]}</span>
              <span className="text-lg font-bold">{date.getDate()}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Schedule list */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-foreground animate-slide-up" style={{ animationDelay: "0.1s" }}>
          {selectedDate.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}
        </h2>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : schedule && schedule.length > 0 ? (
          <div className="relative">
            <div className="absolute left-5 top-4 bottom-4 w-0.5 bg-border" />

            <div className="space-y-4">
              {schedule.map((item, index) => (
                <div
                  key={item.id}
                  className="flex gap-4 animate-slide-up group"
                  style={{ animationDelay: `${0.1 + index * 0.05}s` }}
                >
                  {/* Time column */}
                  <div className="w-10 shrink-0 relative z-10">
                    <div className={cn("w-2.5 h-2.5 rounded-full mx-auto", item.color)} />
                  </div>

                  {/* Content */}
                  <div className="flex-1 bg-card rounded-2xl p-4 shadow-card border border-border/50 hover:shadow-md transition-all">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-semibold text-foreground">{item.subject}</h3>
                      <div className="flex items-center gap-2">
                        <div className={cn("w-2 h-2 rounded-full", item.color)} />
                        <button
                          onClick={() => handleDeleteEvent(item.id)}
                          className="p-1 rounded opacity-0 group-hover:opacity-100 hover:bg-destructive/10 hover:text-destructive transition-all"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{item.start_time.slice(0, 5)} - {item.end_time.slice(0, 5)}</span>
                      </div>
                      {item.location && (
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5" />
                          <span>{item.location}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center py-12 animate-fade-in">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-secondary flex items-center justify-center">
              <span className="text-3xl">📚</span>
            </div>
            <p className="text-muted-foreground">No classes scheduled</p>
            <p className="text-sm text-muted-foreground mt-1">Enjoy your free day!</p>
          </div>
        )}
      </div>

      {/* Add Event Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
          <div className="bg-card rounded-3xl p-6 w-full max-w-md shadow-lg border border-border/50 animate-slide-up">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-foreground">New Event</h2>
              <button
                onClick={() => setShowForm(false)}
                className="p-2 rounded-lg hover:bg-secondary transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateEvent} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Subject/Class</label>
                <input
                  type="text"
                  value={newEvent.subject}
                  onChange={(e) => setNewEvent({ ...newEvent, subject: e.target.value })}
                  placeholder="e.g. Mathematics"
                  className="w-full px-4 py-3 bg-secondary border border-border/50 rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Location (optional)</label>
                <input
                  type="text"
                  value={newEvent.location}
                  onChange={(e) => setNewEvent({ ...newEvent, location: e.target.value })}
                  placeholder="e.g. Room 201"
                  className="w-full px-4 py-3 bg-secondary border border-border/50 rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Date</label>
                <input
                  type="date"
                  value={newEvent.event_date}
                  onChange={(e) => setNewEvent({ ...newEvent, event_date: e.target.value })}
                  className="w-full px-4 py-3 bg-secondary border border-border/50 rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Start Time</label>
                  <input
                    type="time"
                    value={newEvent.start_time}
                    onChange={(e) => setNewEvent({ ...newEvent, start_time: e.target.value })}
                    className="w-full px-4 py-3 bg-secondary border border-border/50 rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">End Time</label>
                  <input
                    type="time"
                    value={newEvent.end_time}
                    onChange={(e) => setNewEvent({ ...newEvent, end_time: e.target.value })}
                    className="w-full px-4 py-3 bg-secondary border border-border/50 rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Color</label>
                <div className="flex gap-2">
                  {colors.map((c) => (
                    <button
                      key={c.value}
                      type="button"
                      onClick={() => setNewEvent({ ...newEvent, color: c.value })}
                      className={cn(
                        "flex-1 py-3 rounded-xl text-sm font-medium transition-all border-2",
                        c.value,
                        newEvent.color === c.value
                          ? "border-foreground/50 shadow-md"
                          : "border-transparent opacity-60 hover:opacity-100"
                      )}
                    />
                  ))}
                </div>
              </div>

              <Button
                type="submit"
                className="w-full mt-4"
                disabled={createEvent.isPending}
              >
                {createEvent.isPending ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  "Create Event"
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
        onClick={() => {
          setNewEvent((prev) => ({
            ...prev,
            event_date: format(selectedDate, "yyyy-MM-dd"),
          }));
          setShowForm(true);
        }}
      >
        <Plus className="w-6 h-6" />
      </Button>
    </PageLayout>
  );
};

export default Schedule;
