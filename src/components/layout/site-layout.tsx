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
        <Navbar />
      </div>

      {/* Page Content */}
      <main className="flex flex-1 flex-col">{children}</main>

      {/* Normal Footer */}
      <Footer />
    </div>
  );
}
