
import { View, Text, ScrollView } from 'react-native'
export default function Screen(){
  return <ScrollView style={{padding:16}}>
    <Text style={{fontSize:20, fontWeight:'600'}}>الامتثال</Text>
    <View style={{height:12}} />
    <Text>تنبيهات: صلاحية الإقامة، تطابق التأمينات، حالة عقود قوى، وحالة ملف WPS.</Text>
  </ScrollView>
}
