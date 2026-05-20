
import { NextRequest } from 'next/server';

type Order = { id:string, listing_id:string, buyer_org_id:string, qty:number, subtotal_cents:number, tax_cents:number, total_cents:number, status:string, po_number?:string, invoice_number?:string, stripe_payment_intent?:string };
const orders: Order[] = [];

function calc(listing:any, qty:number){
  const subtotal = listing.price_cents * qty;
  const tax = Math.round(subtotal * 0.15); // VAT 15% KSA example
  return { subtotal, tax, total: subtotal + tax };
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  // NOTE: lookup listing from a persistent store in production
  const listing = body.listing;
  if(!listing) return Response.json({ ok:false, error:'listing_required' }, { status:400 });
  const { subtotal, tax, total } = calc(listing, body.qty || 1);
  const o: Order = {
    id: crypto.randomUUID(),
    listing_id: listing.id,
    buyer_org_id: body.buyer_org_id || 'ORG-001',
    qty: body.qty || 1,
    subtotal_cents: subtotal,
    tax_cents: tax,
    total_cents: total,
    status: 'created'
  };
  orders.push(o);
  return Response.json({ ok:true, order:o });
}

export async function GET(){
  return Response.json({ ok:true, orders });
}
