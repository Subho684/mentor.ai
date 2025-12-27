import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { PageLayout } from "@/components/layout/PageLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Play, Pause, RotateCcw, Coffee, BookOpen, Brain, Loader2, Target, Flame, Trophy, Clock, Zap, TrendingUp, Quote, Plus, Check, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { useStudySessions, useCreateStudySession } from "@/hooks/useStudySessions";
import { useToast } from "@/hooks/use-toast";
import { format, isToday, subDays, startOfDay } from "date-fns";

const presets = [
  { label: "Focus", duration: 25 * 60, icon: Brain, gradient: "gradient-primary", type: "focus" as const },
  { label: "Short Break", duration: 5 * 60, icon: Coffee, gradient: "gradient-success", type: "short_break" as const },
  { label: "Long Break", duration: 15 * 60, icon: BookOpen, gradient: "gradient-accent", type: "long_break" as const },
];

const defaultSubjects = [
  { name: "Mathematics", color: "bg-blue-500/20 text-blue-500 border-blue-500/30" },
  { name: "Physics", color: "bg-purple-500/20 text-purple-500 border-purple-500/30" },
  { name: "Chemistry", color: "bg-green-500/20 text-green-500 border-green-500/30" },
  { name: "Biology", color: "bg-emerald-500/20 text-emerald-500 border-emerald-500/30" },
  { name: "English", color: "bg-amber-500/20 text-amber-500 border-amber-500/30" },
  { name: "History", color: "bg-orange-500/20 text-orange-500 border-orange-500/30" },
  { name: "Computer Science", color: "bg-cyan-500/20 text-cyan-500 border-cyan-500/30" },
  { name: "Economics", color: "bg-pink-500/20 text-pink-500 border-pink-500/30" },
];

const defaultTopics: Record<string, string[]> = {
  "Mathematics": ["Algebra", "Calculus", "Geometry", "Statistics", "Trigonometry"],
  "Physics": ["Mechanics", "Thermodynamics", "Optics", "Electromagnetism", "Modern Physics"],
  "Chemistry": ["Organic", "Inorganic", "Physical Chemistry", "Analytical", "Biochemistry"],
  "Biology": ["Cell Biology", "Genetics", "Ecology", "Anatomy", "Evolution"],
  "English": ["Grammar", "Literature", "Writing", "Vocabulary", "Comprehension"],
  "History": ["Ancient History", "Medieval", "Modern History", "World Wars", "Indian History"],
  "Computer Science": ["Programming", "Data Structures", "Algorithms", "Databases", "Web Dev"],
  "Economics": ["Microeconomics", "Macroeconomics", "Finance", "Statistics", "Accounting"],
};

const motivationalQuotes = [
  { quote: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { quote: "Focus on being productive instead of busy.", author: "Tim Ferriss" },
  { quote: "Success is the sum of small efforts repeated.", author: "Robert Collier" },
  { quote: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
  { quote: "Don't watch the clock; do what it does. Keep going.", author: "Sam Levenson" },
];

const Timer = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const { data: sessions, isLoading } = useStudySessions();
  const createSession = useCreateStudySession();

  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [selectedPreset, setSelectedPreset] = useState(0);
  const [dailyGoal] = useState(4);
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [customSubject, setCustomSubject] = useState("");
  const [showSubjectDialog, setShowSubjectDialog] = useState(false);
  const [showTopicSelector, setShowTopicSelector] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth");
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isRunning) {
      setIsRunning(false);
      handleSessionComplete();
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, timeLeft]);

  const handleSessionComplete = async () => {
    if (startTimeRef.current) {
      const durationMinutes = Math.round((Date.now() - startTimeRef.current) / 60000);
      const fullSubject = selectedTopic 
        ? `${selectedSubject} - ${selectedTopic}` 
        : selectedSubject;
      
      try {
        await createSession.mutateAsync({
          duration_minutes: durationMinutes,
          session_type: presets[selectedPreset].type,
          subject: fullSubject,
        });
        toast({
          title: "Session completed! 🎉",
          description: fullSubject 
            ? `Great job studying ${fullSubject}!` 
            : `Great job! You completed a ${presets[selectedPreset].label} session.`,
        });
      } catch {
        // Silently fail
      }
      
      startTimeRef.current = null;
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const handlePresetChange = (index: number) => {
    setSelectedPreset(index);
    setTimeLeft(presets[index].duration);
    setIsRunning(false);
    startTimeRef.current = null;
  };

  const handleReset = () => {
    setTimeLeft(presets[selectedPreset].duration);
    setIsRunning(false);
    startTimeRef.current = null;
  };

  const handleToggle = () => {
    if (!isRunning && timeLeft === presets[selectedPreset].duration) {
      startTimeRef.current = Date.now();
    }
    setIsRunning(!isRunning);
  };

  const handleSubjectSelect = (subject: string) => {
    setSelectedSubject(subject);
    setSelectedTopic(null);
    setShowSubjectDialog(false);
    if (defaultTopics[subject]) {
      setShowTopicSelector(true);
    }
  };

  const handleCustomSubject = () => {
    if (customSubject.trim()) {
      setSelectedSubject(customSubject.trim());
      setSelectedTopic(null);
      setCustomSubject("");
      setShowSubjectDialog(false);
    }
  };

  const handleClearSubject = () => {
    setSelectedSubject(null);
    setSelectedTopic(null);
    setShowTopicSelector(false);
  };

  const progress = ((presets[selectedPreset].duration - timeLeft) / presets[selectedPreset].duration) * 100;

  // Calculate stats
  const todaySessions = sessions?.filter((s) => isToday(new Date(s.completed_at))) || [];
  const focusSessionsToday = todaySessions.filter((s) => s.session_type === "focus");
  const totalMinutesToday = focusSessionsToday.reduce((acc, s) => acc + s.duration_minutes, 0);
  const studyHoursToday = (totalMinutesToday / 60).toFixed(1);
  
  const weekStart = startOfDay(subDays(new Date(), 6));
  const weekSessions = sessions?.filter((s) => new Date(s.completed_at) >= weekStart) || [];
  const weekFocusSessions = weekSessions.filter((s) => s.session_type === "focus");
  const totalMinutesWeek = weekFocusSessions.reduce((acc, s) => acc + s.duration_minutes, 0);
  const studyHoursWeek = (totalMinutesWeek / 60).toFixed(1);

  const calculateStreak = () => {
    if (!sessions || sessions.length === 0) return 0;
    let streak = 0;
    let currentDate = new Date();
    
    for (let i = 0; i < 30; i++) {
      const dayStart = startOfDay(subDays(currentDate, i));
      const dayEnd = new Date(dayStart);
      dayEnd.setDate(dayEnd.getDate() + 1);
      
      const hasFocusSession = sessions.some(
        (s) => s.session_type === "focus" && 
        new Date(s.completed_at) >= dayStart && 
        new Date(s.completed_at) < dayEnd
      );
      
      if (hasFocusSession) {
        streak++;
      } else if (i > 0) {
        break;
      }
    }
    return streak;
  };

  const streak = calculateStreak();
  const goalProgress = Math.min((focusSessionsToday.length / dailyGoal) * 100, 100);
  const randomQuote = motivationalQuotes[Math.floor(Date.now() / 86400000) % motivationalQuotes.length];

  // Get subject stats
  const subjectStats = weekFocusSessions.reduce((acc, s) => {
    const subject = s.subject?.split(" - ")[0] || "General";
    acc[subject] = (acc[subject] || 0) + s.duration_minutes;
    return acc;
  }, {} as Record<string, number>);

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <PageLayout title="Focus Zone">
      {/* Subject/Topic Selector */}
      <Card className="glass border-border/50 mb-4 animate-slide-up">
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-3">
            <Label className="text-sm font-medium flex items-center gap-2">
              <Target className="w-4 h-4 text-primary" />
              What are you studying?
            </Label>
            {selectedSubject && (
              <button 
                onClick={handleClearSubject}
                className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1"
              >
                <X className="w-3 h-3" /> Clear
              </button>
            )}
          </div>
          
          {selectedSubject ? (
            <div className="space-y-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className={cn(
                  "px-3 py-1.5 rounded-full text-sm font-medium border",
                  defaultSubjects.find(s => s.name === selectedSubject)?.color || "bg-primary/20 text-primary border-primary/30"
                )}>
                  {selectedSubject}
                </span>
                {selectedTopic && (
                  <>
                    <span className="text-muted-foreground">→</span>
                    <span className="px-3 py-1.5 rounded-full text-sm font-medium bg-secondary text-secondary-foreground">
                      {selectedTopic}
                    </span>
                  </>
                )}
              </div>
              
              {/* Topic selector */}
              {showTopicSelector && defaultTopics[selectedSubject] && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {defaultTopics[selectedSubject].map((topic) => (
                    <button
                      key={topic}
                      onClick={() => setSelectedTopic(selectedTopic === topic ? null : topic)}
                      className={cn(
                        "px-2.5 py-1 rounded-lg text-xs transition-all",
                        selectedTopic === topic
                          ? "bg-primary text-primary-foreground"
                          : "bg-secondary/50 text-muted-foreground hover:bg-secondary"
                      )}
                    >
                      {topic}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <Dialog open={showSubjectDialog} onOpenChange={setShowSubjectDialog}>
              <DialogTrigger asChild>
                <Button variant="outline" className="w-full justify-start text-muted-foreground">
                  <Plus className="w-4 h-4 mr-2" />
                  Select subject or topic...
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-sm">
                <DialogHeader>
                  <DialogTitle>Choose Subject</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-2">
                    {defaultSubjects.map((subject) => (
                      <button
                        key={subject.name}
                        onClick={() => handleSubjectSelect(subject.name)}
                        className={cn(
                          "p-3 rounded-xl text-sm font-medium border transition-all hover:scale-[1.02]",
                          subject.color
                        )}
                      >
                        {subject.name}
                      </button>
                    ))}
                  </div>
                  
                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <span className="w-full border-t border-border" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                      <span className="bg-background px-2 text-muted-foreground">or add custom</span>
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <Input
                      placeholder="Enter subject name..."
                      value={customSubject}
                      onChange={(e) => setCustomSubject(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleCustomSubject()}
                    />
                    <Button size="icon" onClick={handleCustomSubject} disabled={!customSubject.trim()}>
                      <Check className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          )}
        </CardContent>
      </Card>

      {/* Motivational Quote */}
      <Card className="glass border-border/50 mb-4 animate-slide-up" style={{ animationDelay: "0.05s" }}>
        <CardContent className="p-3">
          <div className="flex items-start gap-2">
            <Quote className="w-4 h-4 text-primary shrink-0 mt-0.5" />
            <div>
              <p className="text-xs text-foreground italic">"{randomQuote.quote}"</p>
              <p className="text-[10px] text-muted-foreground mt-0.5">— {randomQuote.author}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Daily Goal Progress */}
      <Card className="glass border-border/50 mb-4 animate-slide-up" style={{ animationDelay: "0.1s" }}>
        <CardContent className="p-3">
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5 text-primary" />
              <span className="text-xs font-medium">Daily Goal</span>
            </div>
            <span className="text-xs text-muted-foreground">
              {focusSessionsToday.length}/{dailyGoal}
            </span>
          </div>
          <div className="w-full h-1.5 bg-secondary rounded-full overflow-hidden">
            <div 
              className="h-full gradient-primary rounded-full transition-all duration-500"
              style={{ width: `${goalProgress}%` }}
            />
          </div>
        </CardContent>
      </Card>

      {/* Preset selector */}
      <div className="flex gap-2 mb-4 animate-slide-up" style={{ animationDelay: "0.15s" }}>
        {presets.map((preset, index) => {
          const Icon = preset.icon;
          return (
            <button
              key={preset.label}
              onClick={() => handlePresetChange(index)}
              className={cn(
                "flex-1 flex flex-col items-center gap-1 p-2.5 rounded-xl transition-all duration-200",
                selectedPreset === index
                  ? cn(preset.gradient, "text-primary-foreground shadow-glow")
                  : "bg-card border border-border/50 text-muted-foreground hover:bg-secondary"
              )}
            >
              <Icon className="w-4 h-4" />
              <span className="text-[10px] font-medium">{preset.label}</span>
            </button>
          );
        })}
      </div>

      {/* Timer circle */}
      <div className="relative flex items-center justify-center mb-4 animate-scale-in">
        <svg className="w-56 h-56 -rotate-90">
          <circle
            cx="112"
            cy="112"
            r="100"
            stroke="currentColor"
            strokeWidth="8"
            fill="none"
            className="text-secondary"
          />
          <circle
            cx="112"
            cy="112"
            r="100"
            stroke="url(#progressGradient)"
            strokeWidth="8"
            fill="none"
            strokeLinecap="round"
            style={{
              strokeDasharray: 2 * Math.PI * 100,
              strokeDashoffset: 2 * Math.PI * 100 - (progress / 100) * 2 * Math.PI * 100,
              transition: "stroke-dashoffset 0.5s ease",
            }}
          />
          <defs>
            <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="hsl(234, 89%, 64%)" />
              <stop offset="100%" stopColor="hsl(262, 83%, 58%)" />
            </linearGradient>
          </defs>
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl font-bold text-foreground tracking-tight">
            {formatTime(timeLeft)}
          </span>
          <span className="text-xs text-muted-foreground mt-1">
            {selectedSubject || presets[selectedPreset].label}
          </span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-4 mb-4 animate-slide-up" style={{ animationDelay: "0.2s" }}>
        <Button
          variant="secondary"
          size="icon"
          onClick={handleReset}
          className="w-11 h-11 rounded-full"
        >
          <RotateCcw className="w-4 h-4" />
        </Button>

        <Button
          size="lg"
          onClick={handleToggle}
          className="w-14 h-14 rounded-full shadow-glow"
        >
          {isRunning ? (
            <Pause className="w-6 h-6" />
          ) : (
            <Play className="w-6 h-6 ml-0.5" />
          )}
        </Button>

        <div className="w-11 h-11" />
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-4 gap-2 mb-4 animate-slide-up" style={{ animationDelay: "0.25s" }}>
        <div className="bg-card rounded-xl p-2.5 shadow-card border border-border/50 text-center">
          <p className="text-lg font-bold text-primary">
            {isLoading ? "-" : focusSessionsToday.length}
          </p>
          <p className="text-[9px] text-muted-foreground">Today</p>
        </div>
        <div className="bg-card rounded-xl p-2.5 shadow-card border border-border/50 text-center">
          <p className="text-lg font-bold text-success">
            {isLoading ? "-" : `${studyHoursToday}h`}
          </p>
          <p className="text-[9px] text-muted-foreground">Hours</p>
        </div>
        <div className="bg-card rounded-xl p-2.5 shadow-card border border-border/50 text-center">
          <div className="flex items-center justify-center gap-0.5">
            <Flame className="w-3.5 h-3.5 text-orange-500" />
            <p className="text-lg font-bold text-orange-500">
              {isLoading ? "-" : streak}
            </p>
          </div>
          <p className="text-[9px] text-muted-foreground">Streak</p>
        </div>
        <div className="bg-card rounded-xl p-2.5 shadow-card border border-border/50 text-center">
          <p className="text-lg font-bold text-accent-foreground">
            {isLoading ? "-" : `${studyHoursWeek}h`}
          </p>
          <p className="text-[9px] text-muted-foreground">Week</p>
        </div>
      </div>

      {/* Subject Stats */}
      {Object.keys(subjectStats).length > 0 && (
        <Card className="glass border-border/50 mb-4 animate-slide-up" style={{ animationDelay: "0.3s" }}>
          <CardHeader className="pb-2 pt-3 px-3">
            <CardTitle className="text-xs flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-primary" />
              This Week by Subject
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0 px-3 pb-3">
            <div className="space-y-2">
              {Object.entries(subjectStats)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 4)
                .map(([subject, minutes]) => (
                  <div key={subject} className="flex items-center justify-between">
                    <span className="text-xs text-foreground truncate flex-1">{subject}</span>
                    <span className="text-xs text-muted-foreground">{(minutes / 60).toFixed(1)}h</span>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent Sessions */}
      {todaySessions.length > 0 && (
        <Card className="glass border-border/50 animate-slide-up" style={{ animationDelay: "0.35s" }}>
          <CardHeader className="pb-2 pt-3 px-3">
            <CardTitle className="text-xs flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-primary" />
              Today's Sessions
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0 px-3 pb-3">
            <div className="space-y-1.5 max-h-28 overflow-y-auto">
              {todaySessions.slice(0, 5).map((session) => (
                <div
                  key={session.id}
                  className="flex items-center justify-between p-2 rounded-lg bg-secondary/30"
                >
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    {session.session_type === "focus" ? (
                      <Brain className="w-3 h-3 text-primary shrink-0" />
                    ) : session.session_type === "short_break" ? (
                      <Coffee className="w-3 h-3 text-success shrink-0" />
                    ) : (
                      <BookOpen className="w-3 h-3 text-accent-foreground shrink-0" />
                    )}
                    <span className="text-[10px] truncate">
                      {session.subject || session.session_type.replace("_", " ")}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground shrink-0">
                    <span>{session.duration_minutes}m</span>
                    <span>{format(new Date(session.completed_at), "h:mm a")}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </PageLayout>
  );
};

export default Timer;
