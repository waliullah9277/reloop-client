"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { toast } from "sonner";
import {
  Mail,
  MapPin,
  MessageCircle,
  Send,
  ArrowRight,
  Headphones,
} from "lucide-react";

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  function handleChange(
    event: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    toast.info(
      "Your form is ready, but message submission has not been connected yet.",
    );
  }

  const contactInfo = [
    {
      icon: Mail,
      title: "Email Us",
      description: "Have a question? Reach out to our team.",
      value: "Contact email coming soon",
    },
    {
      icon: MapPin,
      title: "Our Location",
      description: "We are building our marketplace from Bangladesh.",
      value: "Bangladesh",
    },
    {
      icon: Headphones,
      title: "Customer Support",
      description: "We are here to help with your shopping experience.",
      value: "Support through ReLoop",
    },
  ];

  return (
    <main className="w-full bg-[#F6F4EE]">
      {/* Hero */}
      <section className="bg-[#172B3A] px-4 py-16 text-white sm:px-6 lg:px-8 lg:py-20">
        <div className="mx-auto max-w-7xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-2xl"
          >
            <span className="inline-flex rounded-full bg-[#D7F36B]/15 px-4 py-2 text-xs font-bold uppercase tracking-widest text-[#D7F36B]">
              Get in Touch
            </span>

            <h1 className="mt-6 font-heading text-4xl font-bold sm:text-5xl lg:text-6xl">
              Let's Start a
              <span className="text-[#D7F36B]"> Conversation.</span>
            </h1>

            <p className="mt-6 text-sm leading-8 text-white/65 sm:text-base">
              Have a question, suggestion, or need help? We would love to hear
              from you. Send us a message and let us know how we can help.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Contact Content */}
      <section className="px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          {/* Left Information */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <span className="text-xs font-bold uppercase tracking-widest text-[#E47B5D]">
              Contact Information
            </span>

            <h2 className="mt-4 font-heading text-3xl font-bold text-[#172B3A] sm:text-4xl">
              We'd Love to Hear From You.
            </h2>

            <p className="mt-5 text-sm leading-8 text-[#172B3A]/60">
              Whether you are a buyer, seller, or simply interested in ReLoop,
              feel free to reach out. Your feedback helps us improve.
            </p>

            <div className="mt-9 space-y-4">
              {contactInfo.map((info) => {
                const Icon = info.icon;

                return (
                  <div
                    key={info.title}
                    className="flex gap-4 rounded-2xl border border-[#172B3A]/10 bg-white p-5"
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#D7F36B]/50 text-[#172B3A]">
                      <Icon size={22} />
                    </div>

                    <div>
                      <h3 className="font-heading font-bold text-[#172B3A]">
                        {info.title}
                      </h3>

                      <p className="mt-1 text-xs leading-6 text-[#172B3A]/55">
                        {info.description}
                      </p>

                      <p className="mt-2 text-sm font-semibold text-[#E47B5D]">
                        {info.value}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-7 rounded-2xl bg-[#172B3A] p-6 text-white">
              <div className="flex items-center gap-3">
                <MessageCircle className="text-[#D7F36B]" size={22} />
                <h3 className="font-heading text-lg font-bold">
                  Let's Connect
                </h3>
              </div>

              <p className="mt-3 text-sm leading-7 text-white/60">
                Your ideas and feedback can help us build a better marketplace
                for everyone.
              </p>
            </div>
          </motion.div>

          {/* Contact Form */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="rounded-3xl border border-[#172B3A]/10 bg-white p-6 shadow-sm sm:p-9"
          >
            <div className="mb-8">
              <h2 className="font-heading text-2xl font-bold text-[#172B3A]">
                Send Us a Message
              </h2>

              <p className="mt-2 text-sm text-[#172B3A]/55">
                Fill out the form below with your details.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="name"
                  className="mb-2 block text-sm font-semibold text-[#172B3A]"
                >
                  Your Name
                </label>

                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  className="w-full rounded-xl border border-[#172B3A]/15 bg-[#F6F4EE]/50 px-4 py-3 text-sm text-[#172B3A] outline-none transition placeholder:text-[#172B3A]/35 focus:border-[#E47B5D] focus:ring-2 focus:ring-[#E47B5D]/10"
                />
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold text-[#172B3A]"
                >
                  Email Address
                </label>

                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-[#172B3A]/15 bg-[#F6F4EE]/50 px-4 py-3 text-sm text-[#172B3A] outline-none transition placeholder:text-[#172B3A]/35 focus:border-[#E47B5D] focus:ring-2 focus:ring-[#E47B5D]/10"
                />
              </div>

              <div>
                <label
                  htmlFor="subject"
                  className="mb-2 block text-sm font-semibold text-[#172B3A]"
                >
                  Subject
                </label>

                <select
                  id="subject"
                  name="subject"
                  required
                  value={formData.subject}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-[#172B3A]/15 bg-[#F6F4EE]/50 px-4 py-3 text-sm text-[#172B3A] outline-none transition focus:border-[#E47B5D] focus:ring-2 focus:ring-[#E47B5D]/10"
                >
                  <option value="" disabled>
                    Select a subject
                  </option>
                  <option value="General Inquiry">General Inquiry</option>
                  <option value="Buying Products">Buying Products</option>
                  <option value="Selling Products">Selling Products</option>
                  <option value="Technical Support">Technical Support</option>
                  <option value="Feedback">Feedback & Suggestions</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="message"
                  className="mb-2 block text-sm font-semibold text-[#172B3A]"
                >
                  Your Message
                </label>

                <textarea
                  id="message"
                  name="message"
                  required
                  rows={5}
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Write your message here..."
                  className="w-full resize-none rounded-xl border border-[#172B3A]/15 bg-[#F6F4EE]/50 px-4 py-3 text-sm text-[#172B3A] outline-none transition placeholder:text-[#172B3A]/35 focus:border-[#E47B5D] focus:ring-2 focus:ring-[#E47B5D]/10"
                />
              </div>

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#172B3A] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#294456]"
              >
                Send Message
                <Send size={17} />
              </button>
            </form>
          </motion.div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="bg-white px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 rounded-3xl bg-[#D7F36B] p-7 text-center sm:p-10 md:flex-row md:text-left">
          <div>
            <h2 className="font-heading text-2xl font-bold text-[#172B3A]">
              Ready to Explore ReLoop?
            </h2>
            <p className="mt-2 text-sm text-[#172B3A]/65">
              Discover products and find something you will love.
            </p>
          </div>

          <a
            href="/products"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#172B3A] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#294456]"
          >
            Explore Products
            <ArrowRight size={17} />
          </a>
        </div>
      </section>
    </main>
  );
}
