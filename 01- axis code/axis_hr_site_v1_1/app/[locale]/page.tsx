import Hero from '@/components/Hero';
import Features from '@/components/Features';
import PricingTable from '@/components/PricingTable';
import PricingCalculator from '@/components/PricingCalculator';
import Footer from '@/components/Footer';

export default function Page(){
  return (
    <main>
      <Hero/>
      <Features/>
      <PricingTable/>
      <PricingCalculator/>
      <Footer/>
    </main>
  );
}
