import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { TeamWithMembers, CreateTeamRequest } from "@shared/schema";

export function useTeams() {
  return useQuery({
    queryKey: ["/api/teams"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/teams");
      return await res.json() as TeamWithMembers[];
    },
  });
}

export function useCreateTeam() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: CreateTeamRequest) => {
      const res = await apiRequest("POST", "/api/teams", data);
      return await res.json() as TeamWithMembers;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/teams"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
    },
  });
}
