import { Suspense } from "react";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-[#F6F4EE]">
      {/* Sticky Navbar */}
      <div className="sticky top-0 z-50 shrink-0">
        <Suspense
          fallback={
            <div className="h-[76px] border-b border-[#172B3A]/10 bg-[#F6F4EE]" />
          }
        >
          <Navbar />
        </Suspense>
      </div>

      {/* Page Content */}
      <main className="flex flex-1 flex-col">{children}</main>

      {/* Normal Footer */}
      <Footer />
    </div>
  );
}
