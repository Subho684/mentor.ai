import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import { subDays, startOfDay } from "date-fns";

export interface StudySession {
  id: string;
  duration_minutes: number;
  session_type: "focus" | "short_break" | "long_break";
  completed_at: string;
  subject?: string | null;
  notes?: string | null;
}

export function useStudySessions() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["study_sessions", user?.id],
    queryFn: async () => {
      // Fetch sessions from the last 7 days for weekly stats
      const weekStart = startOfDay(subDays(new Date(), 6));
      
      const { data, error } = await supabase
        .from("study_sessions")
        .select("*")
        .gte("completed_at", weekStart.toISOString())
        .order("completed_at", { ascending: false });

      if (error) throw error;
      return data as StudySession[];
    },
    enabled: !!user,
  });
}

export function useCreateStudySession() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (session: Omit<StudySession, "id" | "completed_at">) => {
      const { data, error } = await supabase
        .from("study_sessions")
        .insert({
          ...session,
          user_id: user?.id,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["study_sessions"] });
    },
  });
}
