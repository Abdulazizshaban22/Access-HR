
import { View, Text, TextInput, Button, ScrollView } from 'react-native'
import { useState } from 'react'
export default function HRChat(){
  const [q,setQ]=useState('')
  const [res,setRes]=useState<any>(null)
  async function ask(){
    const r = await fetch('/api/ai/deflection/answer',{ method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ text:q }) })
    setRes(await r.json())
  }
  return <ScrollView style={{padding:16}}>
    <Text style={{fontSize:20, fontWeight:'600'}}>محادثة الموارد البشرية (ذكاء)</Text>
    <TextInput value={q} onChangeText={setQ} placeholder="اكتب سؤالك..." />
    <Button title="أرسل" onPress={ask} />
    <Text selectable>{res? JSON.stringify(res, null, 2): ''}</Text>
  </ScrollView>
}
