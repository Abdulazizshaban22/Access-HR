import { getToken } from "next-auth/jwt";
import type { NextRequest } from "next/server";

export async function requireRole(req: NextRequest, roles: string[]){
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  const realmRoles: string[] = (token as any)?.realm_access?.roles || (token as any)?.roles || [];
  const ok = roles.some(r => realmRoles.includes(r));
  return { ok, roles: realmRoles, token };
}
