import { useState, useRef, useEffect } from "react";
import { PageLayout } from "@/components/layout/PageLayout";
import { Button } from "@/components/ui/button";
import { Send, Loader2, Puzzle, HelpCircle, Wind, Bot, User, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import PuzzleGame from "@/components/chat/PuzzleGame";
import QuizGame from "@/components/chat/QuizGame";
import BreathingExercise from "@/components/chat/BreathingExercise";

type Message = { role: "user" | "assistant"; content: string };
type ActivityType = "puzzle" | "quiz" | "breathe" | null;

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/mentor-chat`;

const Chat = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [activeActivity, setActiveActivity] = useState<ActivityType>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const streamChat = async (userMessages: Message[]) => {
    const resp = await fetch(CHAT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
      },
      body: JSON.stringify({ messages: userMessages }),
    });

    if (!resp.ok) {
      const errorData = await resp.json();
      throw new Error(errorData.error || "Failed to get response");
    }

    if (!resp.body) throw new Error("No response body");

    const reader = resp.body.getReader();
    const decoder = new TextDecoder();
    let textBuffer = "";
    let assistantContent = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      textBuffer += decoder.decode(value, { stream: true });

      let newlineIndex: number;
      while ((newlineIndex = textBuffer.indexOf("\n")) !== -1) {
        let line = textBuffer.slice(0, newlineIndex);
        textBuffer = textBuffer.slice(newlineIndex + 1);

        if (line.endsWith("\r")) line = line.slice(0, -1);
        if (line.startsWith(":") || line.trim() === "") continue;
        if (!line.startsWith("data: ")) continue;

        const jsonStr = line.slice(6).trim();
        if (jsonStr === "[DONE]") break;

        try {
          const parsed = JSON.parse(jsonStr);
          const content = parsed.choices?.[0]?.delta?.content as string | undefined;
          if (content) {
            assistantContent += content;
            setMessages((prev) => {
              const last = prev[prev.length - 1];
              if (last?.role === "assistant") {
                return prev.map((m, i) => (i === prev.length - 1 ? { ...m, content: assistantContent } : m));
              }
              return [...prev, { role: "assistant", content: assistantContent }];
            });
          }
        } catch {
          textBuffer = line + "\n" + textBuffer;
          break;
        }
      }
    }
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: Message = { role: "user", content: input.trim() };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      await streamChat([...messages, userMsg]);
    } catch (error) {
      console.error("Chat error:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to send message",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const parseMessageWithLinks = (content: string) => {
    const parts = content.split(/(\[PUZZLE\]|\[QUIZ\]|\[BREATHE\])/g);
    return parts.map((part, i) => {
      if (part === "[PUZZLE]") {
        return (
          <button
            key={i}
            onClick={() => setActiveActivity("puzzle")}
            className="inline-flex items-center gap-1 px-2 py-1 bg-primary/20 text-primary rounded-lg hover:bg-primary/30 transition-colors mx-1"
          >
            <Puzzle className="w-4 h-4" />
            Puzzle
          </button>
        );
      }
      if (part === "[QUIZ]") {
        return (
          <button
            key={i}
            onClick={() => setActiveActivity("quiz")}
            className="inline-flex items-center gap-1 px-2 py-1 bg-accent/20 text-accent-foreground rounded-lg hover:bg-accent/30 transition-colors mx-1"
          >
            <HelpCircle className="w-4 h-4" />
            Quiz
          </button>
        );
      }
      if (part === "[BREATHE]") {
        return (
          <button
            key={i}
            onClick={() => setActiveActivity("breathe")}
            className="inline-flex items-center gap-1 px-2 py-1 bg-success/20 text-success rounded-lg hover:bg-success/30 transition-colors mx-1"
          >
            <Wind className="w-4 h-4" />
            Breathe
          </button>
        );
      }
      return <span key={i}>{part}</span>;
    });
  };

  if (activeActivity) {
    return (
      <PageLayout title="Stress Relief" showBack onBack={() => setActiveActivity(null)}>
        <div className="p-4">
          {activeActivity === "puzzle" && <PuzzleGame onComplete={() => setActiveActivity(null)} />}
          {activeActivity === "quiz" && <QuizGame onComplete={() => setActiveActivity(null)} />}
          {activeActivity === "breathe" && <BreathingExercise onComplete={() => setActiveActivity(null)} />}
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout title="MentorAI Chat" showBack>
      <div className="flex flex-col h-[calc(100vh-180px)]">
        {/* Quick Actions */}
        <div className="p-4 border-b border-border/50">
          <p className="text-sm text-muted-foreground mb-3">Quick stress relief:</p>
          <div className="flex gap-2 flex-wrap">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setActiveActivity("puzzle")}
              className="gap-2"
            >
              <Puzzle className="w-4 h-4" />
              Puzzle
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setActiveActivity("quiz")}
              className="gap-2"
            >
              <HelpCircle className="w-4 h-4" />
              Quiz
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setActiveActivity("breathe")}
              className="gap-2"
            >
              <Wind className="w-4 h-4" />
              Breathe
            </Button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-center px-4">
              <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mb-4">
                <Sparkles className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">Hey there! 👋</h3>
              <p className="text-muted-foreground text-sm max-w-sm">
                I'm MentorAI, your study buddy. Tell me what's on your mind - whether it's stress, studies, or just need someone to chat with!
              </p>
            </div>
          )}

          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              {msg.role === "assistant" && (
                <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4 text-primary" />
                </div>
              )}
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                  msg.role === "user"
                    ? "bg-primary text-primary-foreground rounded-br-md"
                    : "bg-secondary text-foreground rounded-bl-md"
                }`}
              >
                <p className="text-sm whitespace-pre-wrap leading-relaxed">
                  {msg.role === "assistant" ? parseMessageWithLinks(msg.content) : msg.content}
                </p>
              </div>
              {msg.role === "user" && (
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0">
                  <User className="w-4 h-4 text-primary-foreground" />
                </div>
              )}
            </div>
          ))}

          {isLoading && messages[messages.length - 1]?.role === "user" && (
            <div className="flex gap-3 justify-start">
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4 text-primary" />
              </div>
              <div className="bg-secondary rounded-2xl rounded-bl-md px-4 py-3">
                <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t border-border/50">
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="Tell me what's on your mind..."
              className="flex-1 px-4 py-3 bg-secondary border border-border/50 rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
              disabled={isLoading}
            />
            <Button
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              size="icon"
              className="h-12 w-12 rounded-xl"
            >
              {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
            </Button>
          </div>
        </div>
      </div>
    </PageLayout>
  );
};

export default Chat;
