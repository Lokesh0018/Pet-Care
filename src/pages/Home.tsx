import { useSeo } from '@/hooks/useSeo';
import { Hero } from '@/components/hero/Hero';
import { ServicesSection } from '@/components/services/ServicesSection';
import { AboutSection } from '@/components/about/AboutSection';
import { GallerySection } from '@/components/gallery/GallerySection';
import { PricingSection } from '@/components/pricing/PricingSection';
import { Testimonials } from '@/components/testimonials/Testimonials';
import { BookingCta } from '@/components/booking/BookingCta';
import { ShopSection } from '@/components/shop/ShopSection';
import { StructuredData } from '@/components/common/StructuredData';

export default function Home() {
  useSeo({});
  return (
    <>
      <StructuredData />
      <Hero />
      <ServicesSection />
      <AboutSection />
      <GallerySection />
      <PricingSection />
      <Testimonials />
      <BookingCta />
      <ShopSection />
    </>
  );
}
