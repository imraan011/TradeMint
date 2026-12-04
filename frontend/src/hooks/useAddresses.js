import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useAuth } from "@/hooks/useAuth";
import { getErrorMessage } from "@/lib/api";
import * as authService from "@/services/authService";

export const ADDRESSES_QUERY_KEY = ["addresses"];

export function useAddresses() {
  const { isAuthenticated } = useAuth();

  const query = useQuery({
    queryKey: ADDRESSES_QUERY_KEY,
    queryFn: async () => {
      const data = await authService.getAddresses();
      return data?.addresses ?? [];
    },
    enabled: isAuthenticated,
  });

  return {
    ...query,
    addresses: query.data ?? [],
  };
}

export function useAddAddress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload) => authService.addAddress(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADDRESSES_QUERY_KEY });
      toast.success("Address added");
    },
    onError: (err) => {
      toast.error(getErrorMessage(err));
    },
  });
}

export function useDeleteAddress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => authService.deleteAddress(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADDRESSES_QUERY_KEY });
      toast.success("Address deleted");
    },
    onError: (err) => {
      toast.error(getErrorMessage(err));
    },
  });
}
