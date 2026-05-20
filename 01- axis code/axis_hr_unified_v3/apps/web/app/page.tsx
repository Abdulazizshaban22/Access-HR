
'use client'
import { useEffect, useState } from 'react';
import { signIn, signOut, useSession } from 'next-auth/react';

export default function Home() {
  const { data: session, status } = useSession();
  const [employees, setEmployees] = useState<any[]>([]);

  useEffect(() => {
    const load = async () => {
      if (status === 'authenticated') {
        const res = await fetch(process.env.NEXT_PUBLIC_API_URL + '/hr/employees', {
          headers: { Authorization: `Bearer ${(session as any).access_token}` }
        });
        if (res.ok) setEmployees(await res.json());
      }
    };
    load();
  }, [status, session]);

  if (status === 'loading') return <p>Loading...</p>;
  if (status === 'unauthenticated') return <button onClick={() => signIn('keycloak')}>Sign in</button>;

  return (
    <main style={{padding:24}}>
      <h1>Axis HR</h1>
      <p>Signed in as {session?.user?.email || 'Keycloak user'} <button onClick={() => signOut()}>Sign out</button></p>
      <h2>Employees</h2>
      <ul>
        {employees.map((e) => <li key={e.id}>{e.name} — IBAN: {e.iban} — Salary: {e.salaryGross}</li>)}
      </ul>
    </main>
  );
}
