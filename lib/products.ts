import { unstable_cache } from "next/cache";
import { connectToDatabase } from "@/lib/db";
import { Product as ProductModel } from "@/models/Product";
import { Category as CategoryModel } from "@/models/Category";
import { MOCK_PRODUCTS, MOCK_CATEGORIES } from "@/lib/mock-data";
import { CACHE_TAGS } from "@/lib/revalidate";
import { Product, Category } from "@/types";

const REVALIDATE_SECONDS = 3600;

const PRODUCT_LIST_PROJECTION =
  "_id title slug description shortDescription price compareAtPrice category categoryName images variants stock tags isFeatured isBestSeller isMadeToOrder productionDays rating reviewCount createdAt";

const CATEGORY_LIST_PROJECTION =
  "_id name slug description image icon displayOrder";

type GetProductsOptions = {
  category?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: "featured" | "latest" | "price-low" | "price-high" | "best-selling";
  isFeatured?: boolean;
  isBestSeller?: boolean;
  isMadeToOrder?: boolean;
  limit?: number;
};

async function queryProductsFromDb(options?: GetProductsOptions): Promise<Product[]> {
  try {
    const db = await connectToDatabase();
    if (db && ProductModel) {
      const query: Record<string, unknown> = {};
      if (options?.category && options.category !== "all") {
        query.category = options.category;
      }
      if (options?.isFeatured) query.isFeatured = true;
      if (options?.isBestSeller) query.isBestSeller = true;
      if (options?.isMadeToOrder !== undefined) query.isMadeToOrder = options.isMadeToOrder;
      if (options?.minPrice !== undefined || options?.maxPrice !== undefined) {
        query.price = {};
        if (options.minPrice !== undefined) (query.price as Record<string, number>).$gte = options.minPrice;
        if (options.maxPrice !== undefined) (query.price as Record<string, number>).$lte = options.maxPrice;
      }
      if (options?.search) {
        query.$or = [
          { title: { $regex: options.search, $options: "i" } },
          { description: { $regex: options.search, $options: "i" } },
          { tags: { $in: [new RegExp(options.search, "i")] } },
        ];
      }

      let sortOptions: Record<string, 1 | -1> = { createdAt: -1 };
      if (options?.sort === "price-low") sortOptions = { price: 1 };
      else if (options?.sort === "price-high") sortOptions = { price: -1 };
      else if (options?.sort === "best-selling") sortOptions = { reviewCount: -1 };
      else if (options?.sort === "featured") sortOptions = { isFeatured: -1, createdAt: -1 };

      const products = await ProductModel.find(query)
        .select(PRODUCT_LIST_PROJECTION)
        .sort(sortOptions)
        .limit(options?.limit || 100)
        .lean();

      if (products && products.length > 0) {
        return JSON.parse(JSON.stringify(products));
      }
    }
  } catch (err) {
    console.warn("Using fallback mock products:", err);
  }

  let list = [...MOCK_PRODUCTS];

  if (options?.category && options.category !== "all") {
    list = list.filter((p) => p.category === options.category);
  }
  if (options?.isFeatured) {
    list = list.filter((p) => p.isFeatured);
  }
  if (options?.isBestSeller) {
    list = list.filter((p) => p.isBestSeller);
  }
  if (options?.isMadeToOrder !== undefined) {
    list = list.filter((p) => p.isMadeToOrder === options.isMadeToOrder);
  }
  if (options?.minPrice !== undefined) {
    list = list.filter((p) => p.price >= options.minPrice!);
  }
  if (options?.maxPrice !== undefined) {
    list = list.filter((p) => p.price <= options.maxPrice!);
  }
  if (options?.search) {
    const q = options.search.toLowerCase();
    list = list.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
    );
  }

  if (options?.sort === "price-low") {
    list.sort((a, b) => a.price - b.price);
  } else if (options?.sort === "price-high") {
    list.sort((a, b) => b.price - a.price);
  } else if (options?.sort === "best-selling") {
    list.sort((a, b) => b.reviewCount - a.reviewCount);
  } else if (options?.sort === "featured") {
    list.sort((a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0));
  }

  if (options?.limit) {
    list = list.slice(0, options.limit);
  }

  return list;
}

const getProductsCached = unstable_cache(
  async (
    category: string,
    sort: string,
    isFeatured: boolean | undefined,
    isBestSeller: boolean | undefined,
    isMadeToOrder: boolean | undefined,
    minPrice: number | undefined,
    maxPrice: number | undefined,
    limit: number | undefined
  ): Promise<Product[]> => {
    return queryProductsFromDb({
      category: category === "all" ? undefined : category,
      sort: sort as GetProductsOptions["sort"],
      isFeatured,
      isBestSeller,
      isMadeToOrder,
      minPrice,
      maxPrice,
      limit,
    });
  },
  ["products-list"],
  { tags: [CACHE_TAGS.products], revalidate: REVALIDATE_SECONDS }
);

export async function getProducts(options?: GetProductsOptions): Promise<Product[]> {
  if (options?.search) {
    return queryProductsFromDb(options);
  }
  return getProductsCached(
    options?.category || "all",
    options?.sort || "latest",
    options?.isFeatured,
    options?.isBestSeller,
    options?.isMadeToOrder,
    options?.minPrice,
    options?.maxPrice,
    options?.limit
  );
}

const getProductBySlugCached = unstable_cache(
  async (slug: string): Promise<Product | null> => {
    if (!slug) return null;
    try {
      const db = await connectToDatabase();
      if (db && ProductModel) {
        const decodedSlug = decodeURIComponent(slug);
        const queryOr: Record<string, string>[] = [
          { slug },
          { slug: decodedSlug },
        ];
        if (/^[0-9a-fA-F]{24}$/.test(slug)) {
          queryOr.push({ _id: slug });
        }
        const product = await ProductModel.findOne({ $or: queryOr })
          .select("-__v")
          .lean();
        if (product) return JSON.parse(JSON.stringify(product));
      }
    } catch (err) {
      console.warn("Using mock product for slug:", slug, err);
    }
    const decodedSlug = decodeURIComponent(slug);
    const item = MOCK_PRODUCTS.find(
      (p) => p.slug === slug || p.slug === decodedSlug || p._id === slug
    );
    return item || null;
  },
  ["product-by-slug"],
  { tags: [CACHE_TAGS.products], revalidate: REVALIDATE_SECONDS }
);

export async function getProductBySlug(slug: string): Promise<Product | null> {
  return getProductBySlugCached(slug);
}

const getRelatedProductsCached = unstable_cache(
  async (category: string, excludeId: string, limit: number): Promise<Product[]> => {
    try {
      const db = await connectToDatabase();
      if (db && ProductModel) {
        const query: Record<string, unknown> = { category };
        if (/^[0-9a-fA-F]{24}$/.test(excludeId)) {
          query._id = { $ne: excludeId };
        }
        const products = await ProductModel.find(query)
          .select(PRODUCT_LIST_PROJECTION)
          .sort({ createdAt: -1 })
          .limit(limit + 1)
          .lean();
        if (products && products.length > 0) {
          return JSON.parse(JSON.stringify(products))
            .filter((p: Product) => p._id !== excludeId)
            .slice(0, limit);
        }
      }
    } catch (err) {
      console.warn("Using mock related products:", err);
    }
    return MOCK_PRODUCTS.filter(
      (p) => p._id !== excludeId && p.category === category
    ).slice(0, limit);
  },
  ["related-products"],
  { tags: [CACHE_TAGS.products], revalidate: REVALIDATE_SECONDS }
);

export async function getRelatedProducts(
  category: string,
  excludeId: string,
  limit = 3
): Promise<Product[]> {
  return getRelatedProductsCached(category, excludeId, limit);
}

export const getCategories = unstable_cache(
  async (): Promise<Category[]> => {
    try {
      const db = await connectToDatabase();
      if (db && CategoryModel) {
        const cats = await CategoryModel.find()
          .select(CATEGORY_LIST_PROJECTION)
          .sort({ displayOrder: 1, createdAt: 1 })
          .lean();
        if (cats && cats.length > 0) return JSON.parse(JSON.stringify(cats));
      }
    } catch (err) {
      console.warn("Using mock categories:", err);
    }
    return MOCK_CATEGORIES;
  },
  ["categories-list"],
  { tags: [CACHE_TAGS.categories], revalidate: REVALIDATE_SECONDS }
);

export const getProductSlugs = unstable_cache(
  async (): Promise<string[]> => {
    try {
      const db = await connectToDatabase();
      if (db && ProductModel) {
        const docs = await ProductModel.find().select("slug").lean();
        if (docs && docs.length > 0) {
          return docs.map((d: any) => d.slug).filter(Boolean);
        }
      }
    } catch (err) {
      console.warn("Using mock product slugs:", err);
    }
    return MOCK_PRODUCTS.map((p) => p.slug).filter(Boolean);
  },
  ["product-slugs"],
  { tags: [CACHE_TAGS.products], revalidate: REVALIDATE_SECONDS }
);

export const getCategorySlugs = unstable_cache(
  async (): Promise<string[]> => {
    try {
      const db = await connectToDatabase();
      if (db && CategoryModel) {
        const docs = await CategoryModel.find().select("slug").lean();
        if (docs && docs.length > 0) {
          return docs.map((d: any) => d.slug).filter(Boolean);
        }
      }
    } catch (err) {
      console.warn("Using mock category slugs:", err);
    }
    return MOCK_CATEGORIES.map((c) => c.slug).filter(Boolean);
  },
  ["category-slugs"],
  { tags: [CACHE_TAGS.categories], revalidate: REVALIDATE_SECONDS }
);
