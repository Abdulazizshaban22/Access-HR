
'use client'
import { signIn } from 'next-auth/react';
export default function SignIn() {
  return (
    <main style={{padding:24}}>
      <h1>Sign in</h1>
      <button onClick={() => signIn('keycloak')}>Continue with Keycloak</button>
    </main>
  )
}
