"use client";

import React, { useState } from "react";
import { Send } from "lucide-react";
import { toast } from "sonner";

export function ContactFormClient() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSending(true);
    setTimeout(() => {
      setIsSending(false);
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
      toast.success("Message received! 🌸", {
        description: "Our studio care team will get back to you within 24 business hours.",
      });
    }, 800);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="md:col-span-7 p-8 rounded-4xl bg-white border border-[#EFC8D1] shadow-card space-y-4"
    >
      <div>
        <label className="text-xs font-semibold text-cocoa-700 block mb-1">
          Your Full Name <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          required
          placeholder="e.g. Maya Iyer"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-cream-50 border border-cream-300 text-cocoa-800 focus:outline-none focus:border-dustyrose"
        />
      </div>

      <div>
        <label className="text-xs font-semibold text-cocoa-700 block mb-1">
          Email Address <span className="text-red-500">*</span>
        </label>
        <input
          type="email"
          required
          placeholder="maya@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-cream-50 border border-cream-300 text-cocoa-800 focus:outline-none focus:border-dustyrose"
        />
      </div>

      <div>
        <label className="text-xs font-semibold text-cocoa-700 block mb-1">
          Subject
        </label>
        <input
          type="text"
          placeholder="e.g. Custom Bridal Bouquet Inquiry"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-cream-50 border border-cream-300 text-cocoa-800 focus:outline-none focus:border-dustyrose"
        />
      </div>

      <div>
        <label className="text-xs font-semibold text-cocoa-700 block mb-1">
          Message <span className="text-red-500">*</span>
        </label>
        <textarea
          required
          rows={4}
          placeholder="How can our crochet artisans help you today?"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full text-xs p-3.5 rounded-xl bg-cream-50 border border-cream-300 text-cocoa-800 focus:outline-none focus:border-dustyrose"
        />
      </div>

      <button
        type="submit"
        disabled={isSending}
        className="w-full py-3.5 rounded-full bg-dustyrose hover:bg-[#A3707F] text-white text-xs font-semibold tracking-wider uppercase transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
      >
        <Send className="w-4 h-4" />
        <span>{isSending ? "Sending Note..." : "Send Note to Loom & Love"}</span>
      </button>
    </form>
  );
}
