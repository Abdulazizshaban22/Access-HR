
import { NextRequest } from 'next/server';

export async function POST(req: NextRequest){
  const body = await req.json();
  const invoice = {
    invoice_number: 'AX-' + Math.floor(Math.random()*999999).toString().padStart(6,'0'),
    po_number: body.po_number || null,
    seller: body.seller || { name:'Axis HR Marketplace', vat:'3XXXXXXXXX' },
    buyer: body.buyer || { name:'Your Company LLC', vat:'3YYYYYYYYY' },
    items: body.items || [],
    totals: body.totals || {},
    created_at: new Date().toISOString()
  };
  // In production, render HTML→PDF and store
  return Response.json({ ok:true, invoice });
}
