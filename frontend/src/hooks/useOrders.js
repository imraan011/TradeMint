import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { getErrorMessage } from "@/lib/api";
import * as orderService from "@/services/orderService";

export function useOrders(page = 1, limit = 10) {
  return useQuery({
    queryKey: ["orders", page, limit],
    queryFn: () => orderService.getMyOrders({ page, limit }),
    placeholderData: (prev) => prev,
  });
}

export function useOrder(id) {
  return useQuery({
    queryKey: ["order", id],
    queryFn: () => orderService.getOrder(id),
    enabled: Boolean(id),
  });
}

export function useCancelOrder(orderId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => orderService.cancelOrder(orderId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["order", orderId] });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      toast.success("Order cancelled");
    },
    onError: (err) => {
      toast.error(getErrorMessage(err));
    },
  });
}

export function useUpdateOrderAddress(orderId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (shippingAddress) =>
      orderService.updateOrderAddress(orderId, shippingAddress),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["order", orderId] });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      toast.success("Shipping address updated");
    },
    onError: (err) => {
      toast.error(getErrorMessage(err));
    },
  });
}
