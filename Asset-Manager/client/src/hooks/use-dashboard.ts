import { useQuery } from "@tanstack/react-query";
import type { DashboardStats } from "@shared/schema";

export function useStats() {
  return useQuery({
    queryKey: ["/api/stats"],
    queryFn: async () => {
      // Mocking the response if endpoint doesn't exist yet for robust frontend dev
      const res = await fetch("/api/stats");
      if (!res.ok) {
        // Fallback for demo if API isn't ready
        return {
          totalStudents: 12,
          totalTeams: 3,
          totalEvents: 4,
          totalRegistrations: 15
        } as DashboardStats;
      }
      return await res.json() as DashboardStats;
    },
  });
}
