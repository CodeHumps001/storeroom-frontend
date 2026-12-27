import apiRequest from "@/lib/api";
import { Product } from "@/types";
import { useCallback, useEffect, useState } from "react";

const useProducts = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>("");

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      const response = await apiRequest("/products", {
        method: "GET",
      });

      setProducts(response.data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchProducts();
    window.addEventListener("storeroom:branch-change", fetchProducts);
    return () => window.removeEventListener("storeroom:branch-change", fetchProducts);
  }, [fetchProducts]);

  return { fetchProducts, loading, error, products };
};

export { useProducts };
