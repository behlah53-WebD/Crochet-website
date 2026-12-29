import React from "react";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import Link from "next/link";
import { ProductDetailClient } from "@/components/storefront/ProductDetailClient";
import { ProductCard } from "@/components/storefront/ProductCard";
import { getProductBySlug, getRelatedProducts, getProductSlugs } from "@/lib/products";
import { ChevronRight } from "lucide-react";

export const revalidate = 3600;
export const dynamicParams = true;

export async function generateStaticParams() {
  const slugs = await getProductSlugs();
  return slugs.map((slug) => ({ slug }));
}

interface ProductPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata(props: ProductPageProps): Promise<Metadata> {
  const params = await props.params;
  const slug = params?.slug;
  if (!slug) {
    return { title: "Product Not Found — Loom & Love" };
  }

  const product = await getProductBySlug(slug);
  if (!product) {
    return { title: "Product Not Found — Loom & Love" };
  }

  return {
    title: `${product.title} — Loom & Love Luxury Crochet`,
    description: product.shortDescription,
    openGraph: {
      title: product.title,
      description: product.shortDescription,
      images: product.images && product.images.length > 0 ? [{ url: product.images[0] }] : [],
    },
  };
}

export default async function ProductPage(props: ProductPageProps) {
  const params = await props.params;
  const slug = params?.slug;

  if (!slug) {
    notFound();
  }

  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const relatedProducts = await getRelatedProducts(product.category, product._id, 3);

  const relatedProductsSlot =
    relatedProducts.length > 0 ? (
      <div className="pt-12 border-t border-[#E5DAC6]">
        <div className="mb-8">
          <span className="text-xs uppercase font-bold tracking-widest text-clay-600">
            Handmade Pairings
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl text-espresso-800 font-bold mt-1">
            Pairs Beautifully With
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {relatedProducts.map((rel) => (
            <ProductCard key={rel._id} product={rel} />
          ))}
        </div>
      </div>
    ) : null;

  return (
    <div className="flex-1 flex flex-col bg-[#FFF9F4]">
      <main className="flex-1 py-8 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumbs */}
          <nav className="flex items-center gap-1.5 text-xs text-cocoa-500 mb-8">
            <Link href="/" className="hover:text-dustyrose">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-cocoa-300" />
            <Link href="/shop" className="hover:text-dustyrose">
              Shop
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-cocoa-300" />
            <Link href={`/category/${product.category}`} className="hover:text-dustyrose">
              {product.categoryName || product.category}
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-cocoa-300" />
            <span className="font-semibold text-cocoa-800 line-clamp-1">
              {product.title}
            </span>
          </nav>

          <ProductDetailClient
            product={product}
            relatedProductsSlot={relatedProductsSlot}
          />
        </div>
      </main>
    </div>
  );
}
