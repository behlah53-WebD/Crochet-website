"use client";

import React from "react";
import Image from "next/image";
import { Star, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface LightboxModalProps {
  isOpen: boolean;
  imageSrc: string;
  alt: string;
  onClose: () => void;
}

export function ProductLightboxModal({
  isOpen,
  imageSrc,
  alt,
  onClose,
}: LightboxModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 bg-[#2B2320]/90 backdrop-blur-md flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="relative max-w-4xl max-h-[90vh] w-full aspect-square rounded-3xl overflow-hidden"
          >
            <Image
              src={imageSrc}
              alt={alt}
              fill
              sizes="(max-width: 1024px) 100vw, 896px"
              className="object-contain"
            />
            <button
              suppressHydrationWarning
              onClick={onClose}
              className="absolute top-4 right-4 p-3 rounded-full bg-[#FAF6F0]/90 hover:bg-[#FAF6F0] text-espresso-800 shadow-md transition-colors"
              aria-label="Close lightbox"
            >
              <X className="w-5 h-5" />
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

interface ReviewModalProps {
  isOpen: boolean;
  reviewName: string;
  reviewRating: number;
  reviewComment: string;
  onNameChange: (val: string) => void;
  onRatingChange: (val: number) => void;
  onCommentChange: (val: string) => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function ReviewSubmissionModal({
  isOpen,
  reviewName,
  reviewRating,
  reviewComment,
  onNameChange,
  onRatingChange,
  onCommentChange,
  onClose,
  onSubmit,
}: ReviewModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto p-4 flex items-center justify-center">
      <div
        onClick={onClose}
        className="fixed inset-0 bg-[#2B2320]/60 backdrop-blur-xs"
      />
      <div className="relative w-full max-w-md bg-[#FDFBF7] rounded-4xl p-6 sm:p-8 shadow-studio-float border border-[#E5DAC6] space-y-4 z-10">
        <h3 className="font-serif text-xl font-bold text-espresso-800">
          Share Your Artisan Experience
        </h3>
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-espresso-700 block mb-1">
              Your Name
            </label>
            <input
              suppressHydrationWarning
              type="text"
              required
              placeholder="e.g. Radhika Sharma"
              value={reviewName}
              onChange={(e) => onNameChange(e.target.value)}
              className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#E5DAC6] text-espresso-800 focus:outline-none focus:border-clay-500"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-espresso-700 block mb-1">
              Rating
            </label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  suppressHydrationWarning
                  type="button"
                  key={star}
                  onClick={() => onRatingChange(star)}
                  className="p-1"
                >
                  <Star
                    className={`w-6 h-6 ${
                      star <= reviewRating
                        ? "fill-amber-500 text-amber-500"
                        : "text-oat-300"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-espresso-700 block mb-1">
              Your Review
            </label>
            <textarea
              suppressHydrationWarning
              required
              rows={4}
              placeholder="What did you love most about the stitches, color, or packaging?"
              value={reviewComment}
              onChange={(e) => onCommentChange(e.target.value)}
              className="w-full text-xs p-3.5 rounded-xl bg-[#FAF6F0] border border-[#E5DAC6] text-espresso-800 focus:outline-none focus:border-clay-500"
            />
          </div>

          <div className="flex gap-2 pt-2">
            <button
              suppressHydrationWarning
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-full border border-[#E5DAC6] text-xs font-semibold text-espresso-600 hover:bg-[#FAF6F0]"
            >
              Cancel
            </button>
            <button
              suppressHydrationWarning
              type="submit"
              className="flex-1 py-2.5 rounded-full bg-clay-500 hover:bg-clay-600 text-[#FAF6F0] text-xs font-semibold uppercase tracking-wider"
            >
              Submit
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
