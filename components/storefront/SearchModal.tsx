"use client";

import React from "react";
import { Search, X, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface SearchModalProps {
  isOpen: boolean;
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
  onQuickSearch: (term: string) => void;
}

export function SearchModal({
  isOpen,
  searchQuery,
  onSearchQueryChange,
  onSubmit,
  onClose,
  onQuickSearch,
}: SearchModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4 bg-cocoa-900/40 backdrop-blur-md">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            className="w-full max-w-2xl bg-white rounded-3xl shadow-atelier p-6 border border-[#EFC8D1] space-y-4"
          >
            <div className="flex items-center justify-between pb-2 border-b border-cream-200">
              <span className="font-serif text-lg font-bold text-cocoa-800 flex items-center gap-2">
                <Search className="w-5 h-5 text-dustyrose" /> Search Loom & Love
              </span>
              <button
                onClick={onClose}
                className="p-1.5 rounded-full text-cocoa-400 hover:text-cocoa-700 hover:bg-cream-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={onSubmit} className="relative">
              <input
                suppressHydrationWarning
                type="text"
                autoFocus
                placeholder="Search handbags, tulip bouquets, amigurumi bunnies, keychains..."
                value={searchQuery}
                onChange={(e) => onSearchQueryChange(e.target.value)}
                className="w-full text-sm pl-4 pr-12 py-3.5 rounded-2xl bg-cream-50 border border-cream-300 text-cocoa-800 focus:outline-none focus:border-dustyrose"
              />
              <button
                suppressHydrationWarning
                type="submit"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-dustyrose text-white rounded-xl hover:bg-[#A3707F]"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-2 text-xs pt-1">
              <span className="text-cocoa-500 text-[11px] uppercase tracking-wider font-semibold">
                Popular Searches:
              </span>
              {["Pink Tote", "Tulips", "Cloud Bunny", "Coasters", "Gift Set"].map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => onQuickSearch(item)}
                  className="px-3 py-1 rounded-full bg-cream-100 hover:bg-blush-100 text-cocoa-700 hover:text-dustyrose transition-colors"
                >
                  {item}
                </button>
              ))}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
