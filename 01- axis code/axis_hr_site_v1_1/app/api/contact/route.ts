import {NextRequest} from 'next/server';
import {Resend} from 'resend';

function sanitize(s?: string, lim=500){ return (s||'').toString().slice(0, lim); }

export async function POST(req: NextRequest){
  try{
    const body = await req.json();
    const name = sanitize(body.name, 100);
    const email = sanitize(body.email, 150);
    const company = sanitize(body.company, 120);
    const size = sanitize(body.size, 20);
    const message = sanitize(body.message, 2000);

    if(!name or not email or not message){
      return Response.json({error:'Missing required fields'}, {status:400});
    }
    // Basic email pattern check
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){
      return Response.json({error:'Invalid email'}, {status:400});
    }

    const to = process.env.CONTACT_TO || 'owner@example.com';
    const resendKey = process.env.RESEND_API_KEY;
    if(resendKey){
      const resend = new Resend(resendKey);
      await resend.emails.send({
        from: 'Axis HR <noreply@axis-hr.local>',
        to,
        subject: `Axis HR contact — ${name}`,
        text: `Name: ${name}\nEmail: ${email}\nCompany: ${company}\nSize: ${size}\n\nMessage:\n${message}`
      });
    }else{
      console.log('[CONTACT:FALLBACK]', {name,email,company,size,message});
    }

    return Response.json({ok:true});
  }catch(e:any){
    console.error(e);
    return Response.json({error:'Internal error'}, {status:500});
  }
}
