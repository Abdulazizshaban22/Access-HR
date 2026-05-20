
import { Tabs } from 'expo-router'
import { useColorScheme } from 'react-native'
import { colors, dark } from '@/src/theme/oasis'
import '@/src/i18n'
import { useTranslation } from 'react-i18next'
import { AuthProvider } from '@/src/state/auth'

export default function Layout(){
  const scheme = useColorScheme()
  const c = scheme==='dark' ? dark : colors
  const { t } = useTranslation()
  return (
    <AuthProvider>
      <Tabs screenOptions={{ 
        tabBarActiveTintColor: c.primary,
        tabBarStyle: { backgroundColor: c.bg },
        headerStyle: { backgroundColor: c.bg },
        headerTintColor: c.fg 
      }}>
        <Tabs.Screen name="index" options={{ title: t('dashboard') }} />
        <Tabs.Screen name="attendance" options={{ title: t('attendance') }} />
        <Tabs.Screen name="leaves" options={{ title: t('leaves') }} />
        <Tabs.Screen name="requests" options={{ title: t('requests') }} />
        <Tabs.Screen name="planner" options={{ title: t('planner') }} />
        <Tabs.Screen name="minutes" options={{ title: t('minutes') }} />
        <Tabs.Screen name="payslips" options={{ title: t('payslips') }} />
        <Tabs.Screen name="notifications" options={{ title: t('notifications') }} />
        <Tabs.Screen name="profile" options={{ title: t('profile') }} />
      </Tabs>
    </AuthProvider>
  )
}
