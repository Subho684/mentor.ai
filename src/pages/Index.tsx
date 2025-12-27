import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { PageLayout } from "@/components/layout/PageLayout";
import { WelcomeHeader } from "@/components/dashboard/WelcomeHeader";
import { QuickStats } from "@/components/dashboard/QuickStats";
import { UpcomingTasks } from "@/components/dashboard/UpcomingTasks";
import { TodaySchedule } from "@/components/dashboard/TodaySchedule";
import { useAuth } from "@/hooks/useAuth";
import { useNotifications } from "@/hooks/useNotifications";
import { Loader2, Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

const Index = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { permissionGranted, requestPermission, scheduleDailyReminder } = useNotifications();

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth");
    }
  }, [user, loading, navigate]);

  // Auto-schedule daily notifications if permission is granted
  useEffect(() => {
    if (user && permissionGranted) {
      scheduleDailyReminder(9, 0); // 9:00 AM daily reminder
    }
  }, [user, permissionGranted]);

  const handleEnableNotifications = async () => {
    const granted = await requestPermission();
    if (granted) {
      await scheduleDailyReminder(9, 0);
      toast({
        title: "Notifications enabled!",
        description: "You'll receive daily reminders at 9:00 AM.",
      });
    } else {
      toast({
        variant: "destructive",
        title: "Permission denied",
        description: "Please enable notifications in your device settings.",
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <PageLayout>
      <WelcomeHeader />
      
      {/* Notification prompt */}
      {!permissionGranted && (
        <div className="mb-4 p-4 bg-primary/10 rounded-xl border border-primary/20">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Bell className="w-5 h-5 text-primary" />
              <div>
                <p className="font-medium text-foreground">Enable Daily Reminders</p>
                <p className="text-sm text-muted-foreground">Get motivated every morning</p>
              </div>
            </div>
            <Button size="sm" onClick={handleEnableNotifications}>
              Enable
            </Button>
          </div>
        </div>
      )}
      
      <QuickStats />
      <div className="mt-6 space-y-6">
        <UpcomingTasks />
        <TodaySchedule />
      </div>
    </PageLayout>
  );
};

export default Index;
