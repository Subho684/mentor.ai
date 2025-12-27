import { ReactNode } from "react";
import { BottomNav } from "./BottomNav";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface PageLayoutProps {
  children: ReactNode;
  title?: string;
  showNav?: boolean;
  showBack?: boolean;
  onBack?: () => void;
}

export function PageLayout({ children, title, showNav = true, showBack, onBack }: PageLayoutProps) {
  const navigate = useNavigate();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate(-1);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {title && (
        <header className="sticky top-0 z-40 glass border-b border-border/50">
          <div className="container max-w-lg mx-auto px-4 h-14 flex items-center gap-3">
            {showBack && (
              <button
                onClick={handleBack}
                className="p-2 -ml-2 rounded-lg hover:bg-secondary transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-foreground" />
              </button>
            )}
            <h1 className="text-lg font-bold text-foreground">{title}</h1>
          </div>
        </header>
      )}
      <main className="container max-w-lg mx-auto px-4 pb-24 pt-4">
        {children}
      </main>
      {showNav && <BottomNav />}
    </div>
  );
}
