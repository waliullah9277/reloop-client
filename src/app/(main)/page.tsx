import HeroSection from "@/components/home/hero-section";
import CategorySection from "@/components/home/category-section";
import FeaturedProducts from "@/components/home/featured-products";
import WhyReLoop from "@/components/home/why-reloop";
import HowItWorks from "@/components/home/how-it-works";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <CategorySection />
      <FeaturedProducts />
      <WhyReLoop />
      <HowItWorks />
    </>
  );
}
