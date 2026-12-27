"use client";

import { Product } from "@/types";
import { Plus } from "lucide-react";

interface ProductGridProps {
  products: Product[];
  onAddToCart: (product: Product) => void;
}

export default function ProductGrid({
  products,
  onAddToCart,
}: ProductGridProps) {
  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="mb-3 text-4xl">🔍</div>
        <p className="text-sm font-medium text-zinc-500">No products found</p>
        <p className="text-xs text-zinc-400">Try a different search term</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-8">
      {products.map((product) => (
        <div
          key={product.id}
          onClick={() => onAddToCart(product)}
          className="group relative cursor-pointer overflow-hidden rounded-2xl border border-zinc-200/80 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-orange-300 hover:shadow-[0_16px_30px_-20px_rgba(15,23,42,.35)] dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-orange-500"
        >
          {/* Image */}
          <div className="relative aspect-square w-full overflow-hidden bg-[#f5f3f0] dark:bg-zinc-800">
            {product.imageUrl ? (
              <img
                src={product.imageUrl}
                alt={product.name}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <span className="text-3xl font-bold text-zinc-300 dark:text-zinc-600">
                  {product.name.charAt(0).toUpperCase()}
                </span>
              </div>
            )}

            {/* Quick add overlay */}
            <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-all group-hover:bg-black/20">
              <div className="flex h-8 w-8 scale-0 items-center justify-center rounded-full bg-orange-500 text-white shadow-lg transition-transform duration-200 group-hover:scale-100">
                <Plus className="h-4 w-4" />
              </div>
            </div>

            {/* Stock badge */}
            {product.quantity <= 10 && (
              <div className="absolute left-1.5 top-1.5 rounded-full bg-red-500 px-1.5 py-0.5 text-[9px] font-bold text-white">
                {product.quantity === 0 ? "Out" : `${product.quantity}`}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="p-3">
            <p className="truncate text-xs font-semibold text-zinc-900 dark:text-zinc-100">
              {product.name}
            </p>
            <p className="mt-0.5 truncate text-[10px] text-zinc-400 dark:text-zinc-500">
              {product.category.name}
            </p>
            <p className="mt-1.5 text-sm font-extrabold tracking-tight text-orange-600 dark:text-orange-400">
              GHS {product.sellingPrice.toFixed(2)}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
