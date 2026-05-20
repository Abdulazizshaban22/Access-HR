
// web/app/(marketing)/page.tsx
export default function Page(){
  return (
    <main className="min-h-screen" style={{padding:'24px'}}>
      <h1 style={{fontSize:36,fontWeight:800}}>Axis HR — الذكاء الذي يجعل الموارد البشرية أكثر إنسانية</h1>
      <p>صفحة هبوط مبنية بـ Next.js. أضفنا CTA مزدوج + أقسام الامتثال + تميّز الذكاء.</p>
      <div style={{display:'flex',gap:8,marginTop:12}}>
        <a href="/demo" style={{padding:'10px 16px',borderRadius:12,background:'#2A9DAF',color:'#0b131a',fontWeight:800}}>ابدأ تجربة</a>
        <a href="/tour" style={{padding:'10px 16px',borderRadius:12,border:'1px solid #D4DCE6'}}>جولة تفاعلية</a>
      </div>
    </main>
  )
}
