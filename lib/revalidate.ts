import { revalidatePath, revalidateTag } from "next/cache";

export const CACHE_TAGS = {
  products: "products",
  categories: "categories",
  homeContent: "home-content",
  siteSettings: "site-settings",
  faqs: "faqs",
  testimonials: "testimonials",
  pageContent: "page-content",
} as const;

export function revalidateCatalog(options?: { slugs?: string[]; categories?: string[] }) {
  revalidateTag(CACHE_TAGS.products, { expire: 0 });
  revalidateTag(CACHE_TAGS.categories, { expire: 0 });
  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/products/[slug]", "page");
  revalidatePath("/category/[slug]", "page");

  for (const slug of options?.slugs || []) {
    if (slug) revalidatePath(`/products/${slug}`);
  }
  for (const category of options?.categories || []) {
    if (category) revalidatePath(`/category/${category}`);
  }
}

export function revalidateCategories(slugs?: string[]) {
  revalidateTag(CACHE_TAGS.categories, { expire: 0 });
  revalidatePath("/", "layout");
  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/category/[slug]", "page");

  for (const slug of slugs || []) {
    if (slug) revalidatePath(`/category/${slug}`);
  }
}

export function revalidateHomeContent() {
  revalidateTag(CACHE_TAGS.homeContent, { expire: 0 });
  revalidatePath("/");
}

export function revalidatePageContent(slug?: string) {
  revalidateTag(CACHE_TAGS.pageContent, { expire: 0 });
  if (slug) {
    revalidatePath(`/${slug}`);
  } else {
    revalidatePath("/about");
  }
}

export function revalidateFaqs() {
  revalidateTag(CACHE_TAGS.faqs, { expire: 0 });
  revalidatePath("/faq");
}

export function revalidateSiteSettings() {
  revalidateTag(CACHE_TAGS.siteSettings, { expire: 0 });
  revalidatePath("/", "layout");
  revalidatePath("/contact");
}

export function revalidateTestimonials() {
  revalidateTag(CACHE_TAGS.testimonials, { expire: 0 });
  revalidatePath("/");
}
