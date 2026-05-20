
export function can(claims:any, perm:string){
  if(!claims) return false
  const perms = claims.permissions || []
  return perms.includes(perm)
}
export function hasRole(claims:any, role:string){
  if(!claims) return false
  const roles = claims.roles || []
  return roles.includes(role)
}
