import React from "react";
import { Navbar } from "@/components/storefront/Navbar";
import { Footer } from "@/components/storefront/Footer";
import { getSiteSettings } from "@/lib/content";
import { getCategories } from "@/lib/products";

export const revalidate = 3600;

export default async function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, categories] = await Promise.all([
    getSiteSettings(),
    getCategories(),
  ]);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar initialSettings={settings} initialCategories={categories} />
      {children}
      <Footer initialSettings={settings} />
    </div>
  );
}
