
const AI_URL = process.env.EXPO_PUBLIC_AI_URL || 'https://ai.example.com'
export async function ai(path: string, init: RequestInit = {}){
  const res = await fetch(AI_URL + path, { headers: { ...(init.headers||{}) }, ...init })
  if(!res.ok) throw new Error('AI error '+res.status)
  return res.json()
}
