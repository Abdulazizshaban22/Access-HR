import * as TaskManager from 'expo-task-manager';
import * as Location from 'expo-location';
import { API_BASE, MAX_GEOFENCE_RADIUS_M } from './config';

export const GEOFENCE_TASK = 'axis-geofence';

TaskManager.defineTask(GEOFENCE_TASK, async ({ data, error }) => {
  if (error) { console.warn('Geofence error:', error); return; }
  const { eventType, region } = data || {};
  try{
    await fetch(`${API_BASE}/attendance/event`, {
      method:'POST',
      headers:{ 'Content-Type':'application/json' },
      body: JSON.stringify({ eventType, region, occurredAt: new Date().toISOString() })
    });
  }catch(e){ console.warn('Post attendance failed', e); }
});

export async function startGeofence(regions){
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== 'granted') throw new Error('Location permission not granted');
  // Clamp radius to platform-friendly values (Android guidance 100-150m)
  const clamped = (regions||[]).map(r => ({ ...r, radius: Math.min(r.radius||MAX_GEOFENCE_RADIUS_M, MAX_GEOFENCE_RADIUS_M) }));
  await Location.startGeofencingAsync(GEOFENCE_TASK, clamped);
}

export function withinGrace(scheduled, now = new Date(), minutes = 10){
  const start = new Date(scheduled);
  const diff = (now.getTime() - start.getTime()) / 60000;
  return diff >= 0 && diff <= minutes;
}
