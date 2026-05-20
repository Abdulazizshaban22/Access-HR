
import * as React from 'react';
import { View, Text, Button, Alert } from 'react-native';
import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';

const TASK = 'axis-geofence-task';

TaskManager.defineTask(TASK, ({ data, error }) => {
  if (error) return;
  const eventType = data.eventType;
  const region = data.region;
  // TODO: POST to API /api/attendance/event { eventType, region, ts }
  console.log('GEOFENCE EVENT', eventType, region);
});

export default function App(){
  const [status, setStatus] = React.useState<string>('init');
  const region = { identifier: 'HQ', latitude: 24.7136, longitude: 46.6753, radius: 200 };

  async function start(){
    const { status } = await Location.requestForegroundPermissionsAsync();
    if(status !== 'granted'){ Alert.alert('Need location permission'); return; }
    const bg = await Location.requestBackgroundPermissionsAsync();
    if(bg.status !== 'granted'){ Alert.alert('Need background permission'); return; }
    await Location.startGeofencingAsync(TASK, [region]);
    setStatus('running');
  }

  return (
    <View style={{ flex:1, alignItems:'center', justifyContent:'center' }}>
      <Text>Axis Attendance — GeoFence</Text>
      <Text>Status: {status}</Text>
      <Button title="Start Geofencing" onPress={start} />
    </View>
  );
}
