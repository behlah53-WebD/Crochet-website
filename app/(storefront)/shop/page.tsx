import React from "react";
import { ShopCatalogClient } from "@/components/storefront/ShopCatalogClient";
import { getProducts, getCategories } from "@/lib/products";

export const revalidate = 3600;

export default async function ShopPage() {
  const [categories, products] = await Promise.all([
    getCategories(),
    getProducts({ sort: "featured" }),
  ]);

  return (
    <div className="flex-1 flex flex-col bg-[#FAF6F0]">
      <main className="flex-1 py-10 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header Banner */}
          <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
            <span className="text-xs uppercase font-bold tracking-widest text-clay-600">
              The Artisan Collection
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl text-espresso-800 font-bold">
              Slow Stitches, Made to Cherish
            </h1>
            <p className="text-xs sm:text-sm text-espresso-600 font-sans leading-relaxed">
              Explore slow-made crochet bags, bouquets, nursery plushies, and custom gifts lovingly crafted one loop at a time from certified milk cotton yarn.
            </p>
          </div>

          <ShopCatalogClient initialProducts={products} categories={categories} />
        </div>
      </main>
    </div>
  );
}
