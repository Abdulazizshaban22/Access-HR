
import { View, Text, ScrollView, Button } from 'react-native'
import * as DocumentPicker from 'expo-document-picker'
import { useTranslation } from 'react-i18next'
import { ai } from '@/src/lib/ai'
import { api } from '@/src/lib/api'
import { useAuth } from '@/src/state/auth'

export default function Screen(){
  const { t } = useTranslation()
  const { state } = useAuth()
  async function uploadAndProcess(){
    const file = await DocumentPicker.getDocumentAsync({ type: 'audio/*' })
    if(file.type === 'success'){
      // NOTE: Replace with real upload; this is a placeholder JSON call.
      const asr = await ai('/asr', { method:'POST', headers:{ Authorization:`Bearer ${state.token}` } })
      const summary = await ai('/summarize', { method:'POST', headers:{ Authorization:`Bearer ${state.token}` }, body: JSON.stringify({ text: asr.text }) })
      const tasks = await ai('/action_items', { method:'POST', headers:{ Authorization:`Bearer ${state.token}` }, body: JSON.stringify({ text: summary.text }) })
      await api('/hr/planner/apply', { method:'POST', headers:{ 'content-type':'application/json', Authorization:`Bearer ${state.token}` }, body: JSON.stringify(tasks) })
    }
  }
  return <ScrollView style={{padding:16}}>
    <Text style={{fontSize:20, fontWeight:'600'}}>{t('minutes')}</Text>
    <View style={{height:12}} />
    <Button title="ارفع تسجيل الصوت وولّد العناصر" onPress={uploadAndProcess} />
  </ScrollView>
}
