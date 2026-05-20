import { View, Text, ScrollView, Button } from 'react-native'
import { useTranslation } from 'react-i18next'
import { api } from '@/src/lib/api'
import { useAuth } from '@/src/state/auth'
import { can } from '@/src/lib/permissions'

export default function Screen(){
  const { t } = useTranslation()
  const { state } = useAuth()
  return <ScrollView style={padding:16}>
    <Text style={fontSize:20, fontWeight:'600'}>{t('requests')}</Text>
    <View style={height:12} />
    <Text>طلبات الاستئذان/الانتداب مع مسار موافقات.</Text>
  </ScrollView>
}
