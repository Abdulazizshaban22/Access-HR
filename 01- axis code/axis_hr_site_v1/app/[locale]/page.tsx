import Hero from '@/components/Hero';
import Features from '@/components/Features';
import Pricing from '@/components/PricingTable';
import Footer from '@/components/Footer';

export default function Page(){
  return (
    <main>
      <Hero/>
      <Features/>
      <Pricing/>
      <Footer/>
    </main>
  );
}
