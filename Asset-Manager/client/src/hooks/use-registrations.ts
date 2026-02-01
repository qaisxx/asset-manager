import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { 
  RegistrationWithDetails, 
  CreateRegistrationRequest,
  UpdateRegistrationRankRequest 
} from "@shared/schema";

export function useRegistrations() {
  return useQuery({
    queryKey: ["/api/registrations"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/registrations");
      return await res.json() as RegistrationWithDetails[];
    },
  });
}

export function useCreateRegistration() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: CreateRegistrationRequest) => {
      const res = await apiRequest("POST", "/api/registrations", data);
      return await res.json() as RegistrationWithDetails;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/registrations"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
    },
  });
}

export function useUpdateRegistrationRank() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...data }: { id: number } & UpdateRegistrationRankRequest) => {
      const res = await apiRequest("PATCH", `/api/registrations/${id}`, data);
      return await res.json() as RegistrationWithDetails;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/registrations"] });
    },
  });
}
