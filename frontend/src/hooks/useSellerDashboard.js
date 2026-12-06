import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { getErrorMessage } from "@/lib/api";
import * as sellerService from "@/services/sellerService";

export function useSellerMetrics() {
  return useQuery({
    queryKey: ["seller", "metrics"],
    queryFn: sellerService.getMetrics,
  });
}

export function useSellerOrders(params = {}) {
  return useQuery({
    queryKey: ["seller", "orders", params],
    queryFn: () => sellerService.getSellerOrders(params),
  });
}

export function useSellerProducts(params = {}) {
  return useQuery({
    queryKey: ["seller", "products", params],
    queryFn: () => sellerService.getSellerProducts(params),
  });
}

export function useCreateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (formData) => sellerService.createProduct(formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["seller", "products"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      toast.success("Product created");
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });
}

export function useUpdateProduct(id) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data) => sellerService.updateProduct(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["seller", "products"] });
      queryClient.invalidateQueries({ queryKey: ["product", id] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      toast.success("Product updated");
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });
}

export function useDeleteProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => sellerService.deleteProduct(id),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ["seller", "products"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      toast.success(res?.message || "Product deleted");
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });
}

export function useUpdateOrderStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ orderId, status, otp }) =>
      sellerService.updateOrderStatus(orderId, status, otp),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["seller", "orders"] });
      queryClient.invalidateQueries({ queryKey: ["order", variables.orderId] });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      toast.success(`Order marked as ${variables.status}`);
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });
}
