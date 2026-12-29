import { unstable_cache } from "next/cache";
import { connectToDatabase } from "@/lib/db";
import { SiteSettings } from "@/models/SiteSettings";
import { HomeContent } from "@/models/HomeContent";
import { FAQ } from "@/models/FAQ";
import { Testimonial } from "@/models/Testimonial";
import { PageContent } from "@/models/PageContent";
import { CACHE_TAGS } from "@/lib/revalidate";
import {
  DEFAULT_SITE_SETTINGS,
  DEFAULT_HOME_CONTENT,
  DEFAULT_TESTIMONIALS,
  DEFAULT_FAQS,
  DEFAULT_ABOUT_PAGE,
} from "@/lib/default-content";

export {
  DEFAULT_SITE_SETTINGS,
  DEFAULT_HOME_CONTENT,
  DEFAULT_TESTIMONIALS,
  DEFAULT_FAQS,
  DEFAULT_ABOUT_PAGE,
};

const REVALIDATE_SECONDS = 3600;

export const getSiteSettings = unstable_cache(
  async () => {
    try {
      const db = await connectToDatabase();
      if (db && SiteSettings) {
        const settings = await SiteSettings.findOne()
          .select("-__v -createdAt -updatedAt")
          .lean();
        if (settings) {
          return {
            ...DEFAULT_SITE_SETTINGS,
            ...JSON.parse(JSON.stringify(settings)),
          };
        }
      }
    } catch (err) {
      console.warn("Could not load SiteSettings from DB, using defaults:", err);
    }
    return DEFAULT_SITE_SETTINGS;
  },
  ["site-settings"],
  { tags: [CACHE_TAGS.siteSettings], revalidate: REVALIDATE_SECONDS }
);

export const getHomePageContent = unstable_cache(
  async () => {
    try {
      const db = await connectToDatabase();
      if (db && HomeContent) {
        const content = await HomeContent.findOne()
          .select("-__v -createdAt -updatedAt")
          .lean();
        if (content) {
          return {
            ...DEFAULT_HOME_CONTENT,
            ...JSON.parse(JSON.stringify(content)),
          };
        }
      }
    } catch (err) {
      console.warn("Could not load HomeContent from DB, using defaults:", err);
    }
    return DEFAULT_HOME_CONTENT;
  },
  ["home-content"],
  { tags: [CACHE_TAGS.homeContent], revalidate: REVALIDATE_SECONDS }
);

export const getFAQs = unstable_cache(
  async () => {
    try {
      const db = await connectToDatabase();
      if (db && FAQ) {
        const faqs = await FAQ.find({ isActive: true })
          .select("_id question answer category displayOrder isActive")
          .sort({ displayOrder: 1, createdAt: 1 })
          .lean();
        if (faqs && faqs.length > 0) {
          return JSON.parse(JSON.stringify(faqs));
        }
      }
    } catch (err) {
      console.warn("Could not load FAQs from DB, using defaults:", err);
    }
    return DEFAULT_FAQS;
  },
  ["faqs-active"],
  { tags: [CACHE_TAGS.faqs], revalidate: REVALIDATE_SECONDS }
);

const getTestimonialsCached = unstable_cache(
  async (featuredOnly: boolean) => {
    try {
      const db = await connectToDatabase();
      if (db && Testimonial) {
        const query = featuredOnly ? { isFeatured: true } : {};
        const testimonials = await Testimonial.find(query)
          .select("_id name city avatar item rating date comment isFeatured displayOrder")
          .sort({ displayOrder: 1, createdAt: -1 })
          .lean();
        if (testimonials && testimonials.length > 0) {
          return JSON.parse(JSON.stringify(testimonials));
        }
      }
    } catch (err) {
      console.warn("Could not load Testimonials from DB, using defaults:", err);
    }
    return DEFAULT_TESTIMONIALS;
  },
  ["testimonials"],
  { tags: [CACHE_TAGS.testimonials], revalidate: REVALIDATE_SECONDS }
);

export async function getTestimonials(featuredOnly = true) {
  return getTestimonialsCached(featuredOnly);
}

const getPageContentCached = unstable_cache(
  async (slug: string) => {
    try {
      const db = await connectToDatabase();
      if (db && PageContent) {
        const page = await PageContent.findOne({ slug })
          .select("slug title subtitle data")
          .lean();
        if (page && page.data) {
          return JSON.parse(JSON.stringify(page.data));
        }
      }
    } catch (err) {
      console.warn(`Could not load PageContent (${slug}) from DB, using defaults:`, err);
    }

    if (slug === "about") return DEFAULT_ABOUT_PAGE;
    return null;
  },
  ["page-content"],
  { tags: [CACHE_TAGS.pageContent], revalidate: REVALIDATE_SECONDS }
);

export async function getPageContent(slug: string) {
  return getPageContentCached(slug);
}
