
const API_URL = process.env.EXPO_PUBLIC_API_URL || 'https://api.example.com/api'
export async function api(path: string, init: RequestInit = {}){
  const res = await fetch(API_URL + path, { headers: { 'content-type':'application/json', ...(init.headers||{}) }, ...init })
  if(!res.ok) throw new Error('API error '+res.status)
  return res.json()
}
