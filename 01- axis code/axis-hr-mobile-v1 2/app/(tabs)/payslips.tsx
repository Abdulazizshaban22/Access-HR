import { View, Text, ScrollView } from 'react-native'
import { useTranslation } from 'react-i18next'
export default function Screen(){
  const { t } = useTranslation()
  return <ScrollView style={padding:16}>
    <Text style={fontSize:20, fontWeight:'600'}>{t('payslips')}</Text>
    <View style={height:12} />
    <Text>عرض كشوف الرواتب (PDF) وتحميلها.</Text>
  </ScrollView>
}
