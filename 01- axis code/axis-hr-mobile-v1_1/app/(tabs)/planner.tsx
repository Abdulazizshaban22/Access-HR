
import { View, Text, ScrollView, Button } from 'react-native'
import { useTranslation } from 'react-i18next'
import { ai } from '@/src/lib/ai'
import { api } from '@/src/lib/api'
import { useAuth } from '@/src/state/auth'

export default function Screen(){
  const { t } = useTranslation()
  const { state } = useAuth()
  async function autoSchedule(){
    const res = await ai('/schedule', { method:'POST', headers:{ Authorization:`Bearer ${state.token}` }})
    await api('/hr/planner/apply', { method:'POST', headers:{ 'content-type':'application/json', Authorization:`Bearer ${state.token}` }, body: JSON.stringify(res) })
  }
  return <ScrollView style={{padding:16}}>
    <Text style={{fontSize:20, fontWeight:'600'}}>{t('planner')}</Text>
    <View style={{height:12}} />
    <Button title="توزيع تلقائي (CP-SAT)" onPress={autoSchedule} />
  </ScrollView>
}
