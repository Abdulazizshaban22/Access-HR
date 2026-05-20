import { View, Text, ScrollView } from 'react-native'
import { useTranslation } from 'react-i18next'
export default function Screen(){
  const { t } = useTranslation()
  return <ScrollView style={padding:16}>
    <Text style={fontSize:20, fontWeight:'600'}>{t('leaves')}</Text>
    <View style={height:12} />
    <Text>طلب إجازة، تتبع الموافقات، رصيد الإجازات.</Text>
  </ScrollView>
}
