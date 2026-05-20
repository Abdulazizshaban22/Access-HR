
export async function POST(req: Request) {
  const body = await req.json()
  // Replace with Resend/SMTP
  console.log('CONTACT', body)
  return Response.json({ ok:true })
}
