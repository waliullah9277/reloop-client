import { Suspense } from "react";

import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";

import AIShoppingAssistant from "@/components/ai/ai-shopping-assistant";

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen min-w-0 flex-col bg-[#F6F4EE]">
      {/* Global Navbar */}
      <div className="sticky top-0 z-50 shrink-0">
        <Suspense
          fallback={
            <div className="h-[76px] border-b border-[#172B3A]/10 bg-[#F6F4EE]" />
          }
        >
          <Navbar />
        </Suspense>
      </div>

      {/* Main Application Pages */}
      <main className="flex min-w-0 flex-1 flex-col">{children}</main>

      {/* Global Footer */}
      <Footer />

      {/* Global ReLoop AI Shopping Assistant */}
      <AIShoppingAssistant />
    </div>
  );
}
