import PricingTable from '@/components/PricingTable';
import PricingCalculator from '@/components/PricingCalculator';
import Footer from '@/components/Footer';
export default function PricingPage(){
  return (
    <main>
      <PricingTable/>
      <PricingCalculator/>
      <Footer/>
    </main>
  );
}
