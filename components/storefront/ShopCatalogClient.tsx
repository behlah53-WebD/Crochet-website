"use client";

import React, { useState, useMemo, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Product, Category } from "@/types";
import { ProductCard } from "./ProductCard";
import { Sparkles, X, RefreshCw } from "lucide-react";

type SortOption = "featured" | "latest" | "price-low" | "price-high" | "best-selling";

interface ShopFilterState {
  category: string;
  search: string;
  sort: SortOption;
  minPrice?: number;
  maxPrice?: number;
  madetoorder?: boolean;
}

const VALID_SORTS = new Set<SortOption>([
  "featured",
  "latest",
  "price-low",
  "price-high",
  "best-selling",
]);

function parseFiltersFromSearchParams(params: URLSearchParams): ShopFilterState {
  const category = params.get("category") || "all";
  const search = params.get("search") || "";
  const rawSort = params.get("sort") as SortOption | null;
  const sort: SortOption = rawSort && VALID_SORTS.has(rawSort) ? rawSort : "featured";
  const minRaw = params.get("minPrice");
  const maxRaw = params.get("maxPrice");
  const minPrice = minRaw && !Number.isNaN(parseInt(minRaw, 10)) ? parseInt(minRaw, 10) : undefined;
  const maxPrice = maxRaw && !Number.isNaN(parseInt(maxRaw, 10)) ? parseInt(maxRaw, 10) : undefined;
  const mtoRaw = params.get("madetoorder");
  const madetoorder = mtoRaw === "true" ? true : mtoRaw === "false" ? false : undefined;

  return { category, search, sort, minPrice, maxPrice, madetoorder };
}

function buildShopUrl(state: ShopFilterState): string {
  const params = new URLSearchParams();
  if (state.category && state.category !== "all") params.set("category", state.category);
  if (state.search) params.set("search", state.search);
  if (state.sort) params.set("sort", state.sort);
  if (state.minPrice !== undefined) params.set("minPrice", String(state.minPrice));
  if (state.maxPrice !== undefined) params.set("maxPrice", String(state.maxPrice));
  if (state.madetoorder !== undefined) params.set("madetoorder", String(state.madetoorder));
  const qs = params.toString();
  return qs ? `/shop?${qs}` : "/shop";
}

function SearchParamsSync({ onChange }: { onChange: (next: ShopFilterState) => void }) {
  const searchParams = useSearchParams();
  const key = searchParams.toString();

  useEffect(() => {
    onChange(parseFiltersFromSearchParams(new URLSearchParams(key)));
  }, [key, onChange]);

  return null;
}

interface ShopCatalogClientProps {
  initialProducts: Product[];
  categories: Category[];
}

export function ShopCatalogClient({
  initialProducts,
  categories,
}: ShopCatalogClientProps) {
  const [filters, setFilters] = useState<ShopFilterState>({
    category: "all",
    search: "",
    sort: "featured",
  });

  useEffect(() => {
    const handlePopState = () => {
      setFilters(parseFiltersFromSearchParams(new URLSearchParams(window.location.search)));
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const applyFilters = (next: ShopFilterState) => {
    setFilters(next);
    const nextUrl = buildShopUrl(next);
    if (`${window.location.pathname}${window.location.search}` !== nextUrl) {
      window.history.pushState(null, "", nextUrl);
    }
  };

  const handleCategoryClick = (e: React.MouseEvent, categorySlug: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    applyFilters({
      category: categorySlug,
      search: filters.search,
      sort: filters.sort,
      minPrice: filters.minPrice,
      maxPrice: filters.maxPrice,
      madetoorder: filters.madetoorder,
    });
  };

  const handleClearSearch = (e: React.MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    applyFilters({
      category: filters.category,
      search: "",
      sort: filters.sort,
    });
  };

  const handleResetFilters = (e: React.MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    applyFilters({
      category: "all",
      search: "",
      sort: "featured",
    });
  };

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const nextSort = e.target.value as SortOption;
    applyFilters({
      ...filters,
      sort: VALID_SORTS.has(nextSort) ? nextSort : "featured",
    });
  };

  const filteredProducts = useMemo(() => {
    let list = [...initialProducts];

    if (filters.category && filters.category !== "all") {
      list = list.filter((p) => p.category === filters.category);
    }
    if (filters.madetoorder !== undefined) {
      list = list.filter((p) => p.isMadeToOrder === filters.madetoorder);
    }
    if (filters.minPrice !== undefined) {
      list = list.filter((p) => p.price >= filters.minPrice!);
    }
    if (filters.maxPrice !== undefined) {
      list = list.filter((p) => p.price <= filters.maxPrice!);
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          (p.tags || []).some((t) => t.toLowerCase().includes(q))
      );
    }

    if (filters.sort === "price-low") {
      list.sort((a, b) => a.price - b.price);
    } else if (filters.sort === "price-high") {
      list.sort((a, b) => b.price - a.price);
    } else if (filters.sort === "best-selling") {
      list.sort((a, b) => (b.reviewCount || 0) - (a.reviewCount || 0));
    } else if (filters.sort === "latest") {
      list.sort((a, b) => {
        const ta = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const tb = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return tb - ta;
      });
    } else {
      list.sort((a, b) => {
        const featDiff = (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
        if (featDiff !== 0) return featDiff;
        const ta = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const tb = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return tb - ta;
      });
    }

    return list;
  }, [initialProducts, filters]);

  const selectedCategory = filters.category;
  const searchQuery = filters.search;
  const selectedSort = filters.sort;

  return (
    <>
      <Suspense fallback={null}>
        <SearchParamsSync onChange={setFilters} />
      </Suspense>

      {/* Category Pill Navigation */}
      <div className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto pb-4 mb-8 scrollbar-none">
        <Link
          href={`/shop?${new URLSearchParams({
            ...(searchQuery ? { search: searchQuery } : {}),
            ...(selectedSort ? { sort: selectedSort } : {}),
          }).toString()}`}
          onClick={(e) => handleCategoryClick(e, "all")}
          className={`px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider whitespace-nowrap transition-all border ${
            selectedCategory === "all"
              ? "bg-clay-500 text-[#FAF6F0] border-clay-500 shadow-linen"
              : "bg-[#FDFBF7] text-espresso-700 border-[#E5DAC6] hover:border-clay-300"
          }`}
        >
          All Pieces
        </Link>
        {categories.map((cat) => (
          <Link
            key={cat.slug}
            href={`/shop?category=${cat.slug}&${new URLSearchParams({
              ...(searchQuery ? { search: searchQuery } : {}),
              ...(selectedSort ? { sort: selectedSort } : {}),
            }).toString()}`}
            onClick={(e) => handleCategoryClick(e, cat.slug)}
            className={`px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider whitespace-nowrap transition-all border ${
              selectedCategory === cat.slug
                ? "bg-clay-500 text-[#FAF6F0] border-clay-500 shadow-linen"
                : "bg-[#FDFBF7] text-espresso-700 border-[#E5DAC6] hover:border-clay-300"
            }`}
          >
            {cat.name}
          </Link>
        ))}
      </div>

      {/* Filter & Sort Toolbar */}
      <div className="p-4 sm:p-5 rounded-3xl bg-[#FDFBF7] border border-[#E5DAC6] shadow-linen flex flex-col sm:flex-row items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-2 text-xs text-espresso-600 font-medium">
          <span className="font-serif font-bold text-espresso-800 text-sm">
            {filteredProducts.length} {filteredProducts.length === 1 ? "Creation" : "Creations"} Found
          </span>
          {searchQuery && (
            <span className="bg-clay-100 text-clay-700 px-2.5 py-1 rounded-full text-[11px] font-sans flex items-center gap-1 border border-clay-200">
              Search: “{searchQuery}”
              <Link
                href={`/shop?category=${selectedCategory}`}
                onClick={handleClearSearch}
                className="hover:text-espresso-800"
              >
                <X className="w-3 h-3" />
              </Link>
            </span>
          )}
        </div>

        {/* Sort Selector */}
        <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
          <span className="text-xs text-espresso-500 hidden sm:inline">Sort by:</span>
          <div className="w-full sm:w-auto">
            <select
              suppressHydrationWarning
              name="sort"
              value={selectedSort}
              onChange={handleSortChange}
              className="w-full sm:w-auto text-xs px-3.5 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#E5DAC6] text-espresso-800 focus:outline-none focus:border-clay-500 font-medium shadow-2xs"
            >
              <option suppressHydrationWarning value="featured">Featured Curations</option>
              <option suppressHydrationWarning value="best-selling">Best Selling</option>
              <option suppressHydrationWarning value="latest">Latest Stitches</option>
              <option suppressHydrationWarning value="price-low">Price: Low to High</option>
              <option suppressHydrationWarning value="price-high">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="py-20 text-center rounded-4xl bg-[#FDFBF7] border border-[#E5DAC6] p-8 space-y-4 shadow-studio-float">
          <div className="w-20 h-20 rounded-full bg-clay-100 text-clay-600 flex items-center justify-center mx-auto border border-clay-200">
            <Sparkles className="w-8 h-8" />
          </div>
          <h3 className="font-serif text-xl font-bold text-espresso-800">
            No handcrafted pieces found
          </h3>
          <p className="text-xs text-espresso-500 max-w-sm mx-auto font-sans">
            We could not find any items matching your current filters. Try resetting the filters or exploring all categories!
          </p>
          <Link
            href="/shop"
            onClick={handleResetFilters}
            className="btn-thread-wrap inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-clay-500 hover:bg-clay-600 text-[#FAF6F0] text-xs font-semibold uppercase tracking-wider transition-all"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reset All Filters</span>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredProducts.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </>
  );
}
