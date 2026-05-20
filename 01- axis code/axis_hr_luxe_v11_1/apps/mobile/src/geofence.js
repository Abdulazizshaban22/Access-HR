import * as TaskManager from 'expo-task-manager';
import * as Location from 'expo-location';

export const GEOFENCE_TASK = 'axis-geofence';

TaskManager.defineTask(GEOFENCE_TASK, ({ data, error }) => {
  if (error) { console.warn('Geofence error:', error); return; }
  const eventType = data?.eventType;
  const region = data?.region;
  // Here you can call your API to mark attendance state
  // fetch(`${API_BASE}/attendance/event`, { method:'POST', body: JSON.stringify({ eventType, region }) })
});

export async function startGeofence(regions){
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== 'granted') throw new Error('Location permission not granted');
  await Location.startGeofencingAsync(GEOFENCE_TASK, regions);
}

// Example usage:
export async function startOfficeFence(){
  const regions = [{
    identifier: 'HQ',
    latitude: 24.7136, longitude: 46.6753, radius: 150,
    notifyOnEnter: true, notifyOnExit: true
  }];
  await startGeofence(regions);
}

// Grace Period helper (minutes window)
export function withinGrace(scheduled, now = new Date(), minutes = 10){
  const start = new Date(scheduled);
  const diff = (now.getTime() - start.getTime()) / 60000;
  return diff >= 0 && diff <= minutes;
}
