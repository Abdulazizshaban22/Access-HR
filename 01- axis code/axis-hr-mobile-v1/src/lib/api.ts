
const API_URL = process.env.EXPO_PUBLIC_API_URL || 'https://api.example.com/api';
const AI_URL = process.env.EXPO_PUBLIC_AI_URL || 'https://ai.example.com';

export async function api(path: string, init: RequestInit = {}){
  const res = await fetch(API_URL + path, { headers: { 'content-type':'application/json', ...(init.headers||{}) }, ...init })
  if(!res.ok) throw new Error('API error ' + res.status)
  return res.json()
}

export async function ai(path: string, init: RequestInit = {}){
  const res = await fetch(AI_URL + path, { headers: { ...(init.headers||{}) }, ...init })
  if(!res.ok) throw new Error('AI error ' + res.status)
  return res.json()
}
