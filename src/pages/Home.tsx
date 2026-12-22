import { useSeo } from '@/hooks/useSeo';
import { CinematicPetHero } from '@/components/hero/CinematicPetHero';
import { Hero } from '@/components/hero/Hero';
import { ServicesSection } from '@/components/services/ServicesSection';
import { AboutSection } from '@/components/about/AboutSection';
import { GallerySection } from '@/components/gallery/GallerySection';
import { PricingSection } from '@/components/pricing/PricingSection';
import { Testimonials } from '@/components/testimonials/Testimonials';
import { ShopSection } from '@/components/shop/ShopSection';
import { BookingCta } from '@/components/booking/BookingCta';
import { BookingSection } from '@/components/booking/BookingSection';
import { ContactSection } from '@/components/contact/ContactSection';
import { StructuredData } from '@/components/common/StructuredData';
import { ScrollPawTrail } from '@/components/common/ScrollPawTrail';

/** The whole site: one page, every section top to bottom */
export default function Home() {
  useSeo({});
  return (
    <>
      <StructuredData />
      <ScrollPawTrail />
      <CinematicPetHero />
      <Hero />
      <ServicesSection />
      <AboutSection />
      <GallerySection />
      <PricingSection />
      <Testimonials />
      <ShopSection />
      <BookingCta />
      <BookingSection />
      <ContactSection />
    </>
  );
}
