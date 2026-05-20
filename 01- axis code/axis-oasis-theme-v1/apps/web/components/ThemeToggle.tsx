
'use client'
import { useEffect, useState } from 'react'
export default function ThemeToggle(){
  const [theme, setTheme] = useState<'oasis-light'|'oasis-dark'>('oasis-light')
  useEffect(()=>{ document.documentElement.setAttribute('data-theme', theme) }, [theme])
  return (
    <button
      aria-label="تبديل الثيم"
      className="btn-primary px-3 py-2 rounded-md"
      onClick={()=> setTheme(t => t==='oasis-light'?'oasis-dark':'oasis-light')}>
      {theme==='oasis-light' ? 'الوضع الداكن' : 'الوضع الفاتح'}
    </button>
  )
}
