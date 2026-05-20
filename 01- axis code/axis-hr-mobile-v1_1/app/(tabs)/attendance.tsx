
import { View, Text, ScrollView, Button } from 'react-native'
import { useTranslation } from 'react-i18next'
import { api } from '@/src/lib/api'
import { useAuth } from '@/src/state/auth'

export default function Screen(){
  const { t } = useTranslation()
  const { state } = useAuth()
  async function checkin(){ await api('/hr/attendance/checkin', { method:'POST', headers:{ Authorization:`Bearer ${state.token}` } }) }
  async function checkout(){ await api('/hr/attendance/checkout', { method:'POST', headers:{ Authorization:`Bearer ${state.token}` } }) }
  return <ScrollView style={{padding:16}}>
    <Text style={{fontSize:20, fontWeight:'600'}}>{t('attendance')}</Text>
    <View style={{height:12}} />
    <Button title={t('checkin')} onPress={checkin} />
    <View style={{height:12}} />
    <Button title={t('checkout')} onPress={checkout} />
  </ScrollView>
}
