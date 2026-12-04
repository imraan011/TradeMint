import { useQuery } from "@tanstack/react-query";
import { getProduct } from "@/services/productService";

export function useProduct(id) {
  return useQuery({
    queryKey: ["product", id],
    queryFn: () => getProduct(id),
    enabled: Boolean(id),
  });
}
