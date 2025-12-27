import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Play, Pause, RotateCcw } from "lucide-react";

interface BreathingExerciseProps {
  onComplete: () => void;
}

type BreathPhase = "inhale" | "hold" | "exhale" | "rest";

const phaseConfig: Record<BreathPhase, { duration: number; label: string; instruction: string }> = {
  inhale: { duration: 4, label: "Breathe In", instruction: "Slowly breathe in through your nose" },
  hold: { duration: 4, label: "Hold", instruction: "Gently hold your breath" },
  exhale: { duration: 4, label: "Breathe Out", instruction: "Slowly exhale through your mouth" },
  rest: { duration: 2, label: "Rest", instruction: "Relax before the next breath" },
};

const phaseOrder: BreathPhase[] = ["inhale", "hold", "exhale", "rest"];

const BreathingExercise = ({ onComplete }: BreathingExerciseProps) => {
  const [isRunning, setIsRunning] = useState(false);
  const [phase, setPhase] = useState<BreathPhase>("inhale");
  const [countdown, setCountdown] = useState(phaseConfig.inhale.duration);
  const [cycles, setCycles] = useState(0);
  const [totalCycles] = useState(4);

  const resetExercise = useCallback(() => {
    setIsRunning(false);
    setPhase("inhale");
    setCountdown(phaseConfig.inhale.duration);
    setCycles(0);
  }, []);

  useEffect(() => {
    if (!isRunning) return;

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          // Move to next phase
          const currentPhaseIndex = phaseOrder.indexOf(phase);
          const nextPhaseIndex = (currentPhaseIndex + 1) % phaseOrder.length;
          const nextPhase = phaseOrder[nextPhaseIndex];

          // Count cycles when completing a full breath
          if (nextPhase === "inhale") {
            setCycles((c) => {
              const newCycles = c + 1;
              if (newCycles >= totalCycles) {
                setIsRunning(false);
                return newCycles;
              }
              return newCycles;
            });
          }

          setPhase(nextPhase);
          return phaseConfig[nextPhase].duration;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isRunning, phase, totalCycles]);

  const getCircleScale = () => {
    const config = phaseConfig[phase];
    const progress = 1 - countdown / config.duration;
    
    switch (phase) {
      case "inhale":
        return 0.6 + progress * 0.4;
      case "hold":
        return 1;
      case "exhale":
        return 1 - progress * 0.4;
      case "rest":
        return 0.6;
      default:
        return 0.6;
    }
  };

  const getPhaseColor = () => {
    switch (phase) {
      case "inhale":
        return "from-primary to-primary/60";
      case "hold":
        return "from-warning to-warning/60";
      case "exhale":
        return "from-success to-success/60";
      case "rest":
        return "from-muted to-muted/60";
    }
  };

  const isCompleted = cycles >= totalCycles && !isRunning;

  return (
    <Card className="p-6 bg-card border-border/50">
      <div className="flex items-center justify-between mb-6">
        <Button variant="ghost" size="sm" onClick={onComplete} className="gap-2">
          <ArrowLeft className="w-4 h-4" />
          Back to Chat
        </Button>
        <div className="text-sm text-muted-foreground">
          Cycle {Math.min(cycles + 1, totalCycles)} / {totalCycles}
        </div>
      </div>

      <h2 className="text-xl font-bold text-center text-foreground mb-2">4-4-4-2 Breathing</h2>
      <p className="text-sm text-muted-foreground text-center mb-8">
        A calming technique to reduce stress and anxiety
      </p>

      {isCompleted ? (
        <div className="text-center py-8 animate-scale-in">
          <div className="w-24 h-24 rounded-full bg-success/20 flex items-center justify-center mx-auto mb-4">
            <span className="text-4xl">🧘</span>
          </div>
          <h3 className="text-2xl font-bold text-foreground mb-2">Well Done!</h3>
          <p className="text-muted-foreground mb-6">
            You completed {totalCycles} breathing cycles. Feeling calmer?
          </p>
          <div className="flex gap-3 justify-center">
            <Button onClick={resetExercise} className="gap-2">
              <RotateCcw className="w-4 h-4" />
              Do Again
            </Button>
            <Button variant="outline" onClick={onComplete}>
              Back to Chat
            </Button>
          </div>
        </div>
      ) : (
        <>
          {/* Breathing circle */}
          <div className="flex justify-center mb-8">
            <div className="relative w-48 h-48 flex items-center justify-center">
              {/* Outer ring */}
              <div className="absolute inset-0 rounded-full border-4 border-border/30" />
              
              {/* Animated circle */}
              <div
                className={`w-40 h-40 rounded-full bg-gradient-to-br ${getPhaseColor()} flex items-center justify-center transition-transform duration-1000 ease-in-out shadow-2xl`}
                style={{ transform: `scale(${getCircleScale()})` }}
              >
                <div className="text-center">
                  <div className="text-4xl font-bold text-white mb-1">{countdown}</div>
                  <div className="text-sm text-white/80">{phaseConfig[phase].label}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Instruction */}
          <p className="text-center text-muted-foreground mb-6 h-6">
            {isRunning ? phaseConfig[phase].instruction : "Press play to begin"}
          </p>

          {/* Controls */}
          <div className="flex justify-center gap-3">
            <Button
              onClick={() => setIsRunning(!isRunning)}
              size="lg"
              className="gap-2 min-w-32"
            >
              {isRunning ? (
                <>
                  <Pause className="w-5 h-5" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="w-5 h-5" />
                  {cycles > 0 ? "Resume" : "Start"}
                </>
              )}
            </Button>
            {cycles > 0 && (
              <Button variant="outline" onClick={resetExercise} size="lg">
                <RotateCcw className="w-5 h-5" />
              </Button>
            )}
          </div>

          {/* Progress */}
          <div className="mt-8">
            <div className="flex gap-2 justify-center">
              {Array.from({ length: totalCycles }).map((_, i) => (
                <div
                  key={i}
                  className={`w-3 h-3 rounded-full transition-colors ${
                    i < cycles ? "bg-success" : i === cycles && isRunning ? "bg-primary" : "bg-border"
                  }`}
                />
              ))}
            </div>
          </div>
        </>
      )}
    </Card>
  );
};

export default BreathingExercise;
