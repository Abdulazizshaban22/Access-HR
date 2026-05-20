
// api/src/modules/attendance/biometric/biometric.connector.ts
// NOTE: This is a generic interface for pulling punches/logs from devices (e.g., ZKTeco/Anviz).
// In production, use device SDK or HTTP bridge; this module normalizes logs to Axis format.
export type Device = { id: string; model: string; host: string; port?: number; key?: string }
export type Punch = { deviceId: string; userCode: string; ts: string; type: 'in'|'out'; raw?: any }

export async function fetchPunches(device: Device, sinceISO?: string): Promise<Punch[]>{
  // Placeholder: implement device-specific protocol here.
  // Option A) HTTP bridge: GET http://host:port/logs?since=...
  // Option B) TCP/UDP SDK: poll and parse raw logs.
  return [
    { deviceId: device.id, userCode: 'E001', ts: new Date().toISOString(), type: 'in' }
  ]
}

export function normalize(p: Punch){
  // Map device user codes to Axis employee IDs via directory mapping
  return { employeeCode: p.userCode, timestamp: p.ts, direction: p.type, source: 'biometric', deviceId: p.deviceId }
}
