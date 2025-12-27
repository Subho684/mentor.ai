import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";

export interface ScheduleEvent {
  id: string;
  subject: string;
  location: string | null;
  event_date: string;
  start_time: string;
  end_time: string;
  color: string;
  created_at: string;
  updated_at: string;
}

export function useSchedule(date?: Date) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["schedule", user?.id, date?.toISOString().split("T")[0]],
    queryFn: async () => {
      let query = supabase
        .from("schedule_events")
        .select("*")
        .order("start_time", { ascending: true });

      if (date) {
        const dateStr = date.toISOString().split("T")[0];
        query = query.eq("event_date", dateStr);
      }

      const { data, error } = await query;

      if (error) throw error;
      return data as ScheduleEvent[];
    },
    enabled: !!user,
  });
}

export function useCreateScheduleEvent() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (event: Omit<ScheduleEvent, "id" | "created_at" | "updated_at">) => {
      const { data, error } = await supabase
        .from("schedule_events")
        .insert({
          ...event,
          user_id: user?.id,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["schedule"] });
    },
  });
}

export function useUpdateScheduleEvent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<ScheduleEvent> & { id: string }) => {
      const { data, error } = await supabase
        .from("schedule_events")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["schedule"] });
    },
  });
}

export function useDeleteScheduleEvent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("schedule_events")
        .delete()
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["schedule"] });
    },
  });
}
