import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, CheckCircle, XCircle, Trophy, RefreshCw } from "lucide-react";

interface QuizGameProps {
  onComplete: () => void;
}

const funQuestions = [
  {
    question: "What is the largest planet in our solar system?",
    options: ["Earth", "Mars", "Jupiter", "Saturn"],
    correct: 2,
  },
  {
    question: "How many colors are in a rainbow?",
    options: ["5", "6", "7", "8"],
    correct: 2,
  },
  {
    question: "What animal is known as the 'King of the Jungle'?",
    options: ["Tiger", "Lion", "Elephant", "Bear"],
    correct: 1,
  },
  {
    question: "Which country invented pizza?",
    options: ["France", "USA", "Italy", "Greece"],
    correct: 2,
  },
  {
    question: "What is the hardest natural substance on Earth?",
    options: ["Gold", "Iron", "Diamond", "Platinum"],
    correct: 2,
  },
  {
    question: "How many legs does an octopus have?",
    options: ["6", "8", "10", "12"],
    correct: 1,
  },
  {
    question: "What is the smallest ocean in the world?",
    options: ["Atlantic", "Indian", "Arctic", "Pacific"],
    correct: 2,
  },
  {
    question: "Which planet is known as the Red Planet?",
    options: ["Venus", "Mars", "Mercury", "Jupiter"],
    correct: 1,
  },
];

const QuizGame = ({ onComplete }: QuizGameProps) => {
  const [questions, setQuestions] = useState<typeof funQuestions>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [isComplete, setIsComplete] = useState(false);

  const initQuiz = () => {
    // Pick 5 random questions
    const shuffled = [...funQuestions].sort(() => Math.random() - 0.5).slice(0, 5);
    setQuestions(shuffled);
    setCurrentIndex(0);
    setScore(0);
    setSelectedAnswer(null);
    setShowResult(false);
    setIsComplete(false);
  };

  useEffect(() => {
    initQuiz();
  }, []);

  const handleAnswer = (optionIndex: number) => {
    if (showResult) return;
    
    setSelectedAnswer(optionIndex);
    setShowResult(true);
    
    if (optionIndex === questions[currentIndex].correct) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((i) => i + 1);
      setSelectedAnswer(null);
      setShowResult(false);
    } else {
      setIsComplete(true);
    }
  };

  if (questions.length === 0) return null;

  const currentQ = questions[currentIndex];

  return (
    <Card className="p-6 bg-card border-border/50">
      <div className="flex items-center justify-between mb-6">
        <Button variant="ghost" size="sm" onClick={onComplete} className="gap-2">
          <ArrowLeft className="w-4 h-4" />
          Back to Chat
        </Button>
        <div className="text-sm text-muted-foreground">
          {currentIndex + 1} / {questions.length}
        </div>
      </div>

      {isComplete ? (
        <div className="text-center py-8 animate-scale-in">
          <Trophy className="w-16 h-16 text-warning mx-auto mb-4" />
          <h3 className="text-2xl font-bold text-foreground mb-2">Quiz Complete! 🎉</h3>
          <p className="text-lg text-muted-foreground mb-2">
            You got <span className="text-primary font-bold">{score}</span> out of{" "}
            <span className="font-bold">{questions.length}</span> correct!
          </p>
          <p className="text-muted-foreground mb-6">
            {score === questions.length
              ? "Perfect score! You're amazing! 🌟"
              : score >= questions.length / 2
              ? "Great job! Keep it up! 💪"
              : "Nice try! Every question is a learning opportunity! 📚"}
          </p>
          <div className="flex gap-3 justify-center">
            <Button onClick={initQuiz} className="gap-2">
              <RefreshCw className="w-4 h-4" />
              Play Again
            </Button>
            <Button variant="outline" onClick={onComplete}>
              Back to Chat
            </Button>
          </div>
        </div>
      ) : (
        <>
          <h2 className="text-xl font-bold text-center text-foreground mb-6">Fun Trivia Quiz</h2>

          <div className="mb-6">
            <p className="text-lg font-medium text-foreground text-center mb-6">
              {currentQ.question}
            </p>

            <div className="space-y-3">
              {currentQ.options.map((option, i) => {
                let buttonStyle = "bg-secondary hover:bg-secondary/80 text-foreground border-border/50";
                
                if (showResult) {
                  if (i === currentQ.correct) {
                    buttonStyle = "bg-success/20 text-success border-success/50";
                  } else if (i === selectedAnswer && i !== currentQ.correct) {
                    buttonStyle = "bg-destructive/20 text-destructive border-destructive/50";
                  } else {
                    buttonStyle = "bg-secondary/50 text-muted-foreground border-border/30";
                  }
                }

                return (
                  <button
                    key={i}
                    onClick={() => handleAnswer(i)}
                    disabled={showResult}
                    className={`w-full p-4 rounded-xl border-2 text-left transition-all duration-200 flex items-center justify-between ${buttonStyle}`}
                  >
                    <span>{option}</span>
                    {showResult && i === currentQ.correct && (
                      <CheckCircle className="w-5 h-5 text-success" />
                    )}
                    {showResult && i === selectedAnswer && i !== currentQ.correct && (
                      <XCircle className="w-5 h-5 text-destructive" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {showResult && (
            <div className="flex justify-center animate-fade-in">
              <Button onClick={handleNext} className="gap-2">
                {currentIndex < questions.length - 1 ? "Next Question" : "See Results"}
              </Button>
            </div>
          )}

          {/* Progress bar */}
          <div className="mt-6">
            <div className="h-2 bg-secondary rounded-full overflow-hidden">
              <div
                className="h-full bg-primary transition-all duration-300"
                style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
              />
            </div>
          </div>
        </>
      )}
    </Card>
  );
};

export default QuizGame;
