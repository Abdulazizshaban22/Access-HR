
'use client'
import { useEffect, useState } from 'react'
export default function ThemeToggle(){
  const [theme, setTheme] = useState<'oasis-light'|'oasis-dark'>('oasis-light')
  useEffect(()=>{ document.documentElement.setAttribute('data-theme', theme) }, [theme])
  return (
    <button className="button" aria-label="تبديل الثيم"
      onClick={()=> setTheme(t=> t==='oasis-light'?'oasis-dark':'oasis-light')}>
      {theme==='oasis-light' ? 'الوضع الداكن' : 'الوضع الفاتح'}
    </button>
  )
}
