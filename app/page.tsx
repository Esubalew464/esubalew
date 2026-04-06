'use client';

import Header from '@/components/Header';
import Hero from '@/components/Hero';
import LiveMarketData from '@/components/LiveMarketData';
import WhyChooseUs from '@/components/WhyChooseUs';
import SecurityTrust from '@/components/SecurityTrust';
import Testimonials from '@/components/Testimonials';
import Footer from '@/components/Footer';

export default function Home() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <Header />
      <Hero />
      <LiveMarketData />
      <WhyChooseUs />
      <SecurityTrust />
      <Testimonials />
      <Footer />
    </main>
  );
}
