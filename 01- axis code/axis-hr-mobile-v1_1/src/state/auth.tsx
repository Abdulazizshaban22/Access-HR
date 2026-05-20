
import React, { createContext, useContext, useEffect, useState } from 'react'
import { getAccessToken } from '@/src/auth/oidc'

type Claims = { sub: string, name?: string, roles?: string[], permissions?: string[] }
type AuthState = { token?: string|null, claims?: Claims|null, loading: boolean }
const Ctx = createContext<{state:AuthState, setState: React.Dispatch<React.SetStateAction<AuthState>>}>(null as any)

export function AuthProvider({children}:{children:React.ReactNode}){
  const [state, setState] = useState<AuthState>({loading:true})
  useEffect(()=>{(async()=>{
    const t = await getAccessToken()
    let claims: Claims|undefined
    try{
      if(t){ const p = JSON.parse(Buffer.from(t.split('.')[1], 'base64').toString('utf-8')); claims = { sub:p.sub, name:p.name, roles:p.realm_access?.roles||p.roles, permissions:p.permissions } }
    } catch {}
    setState({ token: t, claims, loading:false })
  })()},[])
  return <Ctx.Provider value={{state, setState}}>{children}</Ctx.Provider>
}
export function useAuth(){ return useContext(Ctx) }
