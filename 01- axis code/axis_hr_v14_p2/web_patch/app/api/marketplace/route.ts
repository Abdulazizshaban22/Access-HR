
import { NextRequest } from 'next/server';

type Provider = { id:string, name:string, category:string, rating:number, metadata:any, stripe_account_id?:string };
type Listing = { id:string, provider_id:string, title:string, description:string, price_cents:number, currency:string, sku:string, features:any[] };

const providers: Provider[] = [];
const listings: Listing[] = [];

export async function GET() {
  return Response.json({ ok:true, providers, listings });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  if(body.type === 'provider'){
    const p: Provider = { id: crypto.randomUUID(), name: body.name, category: body.category, rating: 5, metadata: body.metadata || {}, stripe_account_id: body.stripe_account_id };
    providers.push(p);
    return Response.json({ ok:true, provider:p });
  }
  if(body.type === 'listing'){
    const l: Listing = { id: crypto.randomUUID(), provider_id: body.provider_id, title: body.title, description: body.description, price_cents: body.price_cents, currency: body.currency || 'SAR', sku: body.sku, features: body.features || [] };
    listings.push(l);
    return Response.json({ ok:true, listing:l });
  }
  return Response.json({ ok:false, error:'unknown_type' }, { status:400 });
}
