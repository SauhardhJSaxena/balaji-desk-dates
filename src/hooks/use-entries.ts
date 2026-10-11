import { queryOptions, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { listEntries } from "@/lib/content.functions";

export const entriesQuery = queryOptions({
  queryKey: ["content-entries"],
  queryFn: () => listEntries(),
  staleTime: 5 * 60_000,
  gcTime: 30 * 60_000,
  refetchOnWindowFocus: false,
});

export function useEntries() {
  const queryClient = useQueryClient();
  useEffect(() => {
    const channel = supabase
      .channel("content-entries")
      .on("postgres_changes", { event: "*", schema: "public", table: "content_entries" }, () => {
        queryClient.invalidateQueries({ queryKey: entriesQuery.queryKey });
      })
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [queryClient]);
  return useQuery(entriesQuery);
}
