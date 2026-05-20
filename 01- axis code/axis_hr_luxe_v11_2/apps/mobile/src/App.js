import React, { useEffect, useState } from 'react';
import { View, Text, Button, Alert } from 'react-native';
import * as Location from 'expo-location';
import { startGeofence, withinGrace } from './geofence';

export default function App(){
  const [coords, setCoords] = useState(null);
  const [status, setStatus] = useState('idle');

  useEffect(()=>{ (async()=>{
    let { status } = await Location.requestForegroundPermissionsAsync();
    if(status === 'granted'){
      const loc = await Location.getCurrentPositionAsync({});
      setCoords(loc.coords);
    }
  })(); }, []);

  async function enableFence(){
    try {
      await startGeofence([{
        identifier: 'HQ',
        latitude: 24.7136, longitude: 46.6753, radius: 200, // will clamp to MAX_GEOFENCE_RADIUS_M
        notifyOnEnter: true, notifyOnExit: true
      }]);
      setStatus('geofence:on');
      Alert.alert('Geofence', 'HQ region monitoring enabled.');
    } catch(e){ Alert.alert('Error', String(e)); }
  }

  function testGrace(){
    const scheduled = new Date(); scheduled.setMinutes(scheduled.getMinutes()-7);
    const ok = withinGrace(scheduled, new Date(), 10);
    Alert.alert('Grace Period', ok ? 'On-time (within grace)' : 'Late');
  }

  return (
    <View style={{ flex:1, alignItems:'center', justifyContent:'center', gap:12, padding: 16 }}>
      <Text>Axis HR — Geofence + Grace + Events</Text>
      <Text>{coords ? `${coords.latitude.toFixed(5)}, ${coords.longitude.toFixed(5)}` : 'طلب إذن الموقع...'}</Text>
      <Button title="تفعيل Geofence HQ" onPress={enableFence} />
      <Button title="اختبار Grace Period" onPress={testGrace} />
      <Text>Status: {status}</Text>
    </View>
  );
}
