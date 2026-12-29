import React from "react";
import { Mail, Phone, MapPin } from "lucide-react";
import { getSiteSettings } from "@/lib/content";
import { ContactFormClient } from "@/components/storefront/ContactFormClient";

export const revalidate = 3600;

export default async function ContactPage() {
  const settings = await getSiteSettings();

  return (
    <div className="flex-1 flex flex-col bg-[#FFF9F4]">
      <main className="flex-1 py-14 sm:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center space-y-3">
            <span className="text-xs uppercase font-semibold tracking-widest text-dustyrose">
              Get in Touch
            </span>
            <h1 className="font-serif text-3xl sm:text-5xl text-cocoa-800 font-bold">
              We’d Love to Hear From You
            </h1>
            <p className="text-xs sm:text-sm text-cocoa-600 max-w-md mx-auto font-sans">
              Have a question about an order, customized colorways, or wholesale inquiries? Send our artisan studio a note.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            {/* Contact details */}
            <div className="md:col-span-5 p-8 rounded-4xl bg-gradient-to-b from-[#F8E9EC] to-white border border-[#EFC8D1] shadow-card space-y-6">
              <h3 className="font-serif text-xl font-bold text-cocoa-800">
                The Artisan Studio
              </h3>

              <div className="space-y-4 text-xs text-cocoa-700">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-dustyrose flex-shrink-0 mt-0.5" />
                  <div>
                    <strong className="block font-semibold">Studio Location:</strong>
                    <span>{settings.studioAddress}</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-dustyrose flex-shrink-0 mt-0.5" />
                  <div>
                    <strong className="block font-semibold">Artisan Email:</strong>
                    <span>{settings.contactEmail}</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-dustyrose flex-shrink-0 mt-0.5" />
                  <div>
                    <strong className="block font-semibold">Studio Helpline:</strong>
                    <span>
                      {settings.phone} ({settings.workingHours})
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-blush-200 text-xs text-cocoa-600 space-y-1">
                <span className="font-serif font-bold text-cocoa-800 block">
                  Studio Visits by Appointment:
                </span>
                <p>{settings.appointmentNote}</p>
              </div>
            </div>

            {/* Message form */}
            <ContactFormClient />
          </div>
        </div>
      </main>
    </div>
  );
}
