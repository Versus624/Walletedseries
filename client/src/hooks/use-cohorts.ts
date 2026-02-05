import { useQuery } from "@tanstack/react-query";
import { api } from "@shared/routes";

export function useCohorts() {
  return useQuery({
    queryKey: [api.cohorts.list.path],
    queryFn: async () => {
      const res = await fetch(api.cohorts.list.path);
      if (!res.ok) throw new Error("Failed to fetch cohorts");
      return api.cohorts.list.responses[200].parse(await res.json());
    },
  });
}

export function useCohort(id: number) {
  return useQuery({
    queryKey: [api.cohorts.get.path, id],
    queryFn: async () => {
      // Manual URL construction since buildUrl is not exported from this snippet context in the prompt
      // but provided in implementation context. Assuming direct replacement works:
      const path = api.cohorts.get.path.replace(':id', id.toString());
      const res = await fetch(path);
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch cohort");
      return api.cohorts.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}
