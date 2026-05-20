
import http from 'http';
import fetch from 'node-fetch';
import client from 'prom-client';

const register = new client.Registry();
client.collectDefaultMetrics({ register });

const attendanceGauge = new client.Gauge({ name: 'axis_attendance_rate', help: 'Overall attendance rate (0..1)' });
const absenceGauge = new client.Gauge({ name: 'axis_absence_official', help: 'Official absence rate (0..1)' });

register.registerMetric(attendanceGauge);
register.registerMetric(absenceGauge);

const API_BASE = process.env.API_BASE || 'http://api-blue:3001';
const INTERVAL = parseInt(process.env.SCRAPE_INTERVAL || '30', 10);

async function tick() {
  try {
    // Replace with your actual KPIs endpoint if different
    const r = await fetch(`${API_BASE}/api/insights/kpis`);
    if (r.ok) {
      const j = await r.json();
      if (typeof j.attendanceRate === 'number') attendanceGauge.set(j.attendanceRate);
      if (typeof j.absenceOfficial === 'number') absenceGauge.set(j.absenceOfficial);
    }
  } catch (e) {
    // swallow errors
  }
}

setInterval(tick, INTERVAL * 1000);
tick();

const server = http.createServer(async (req, res) => {
  if (req.url === '/metrics') {
    res.setHeader('Content-Type', register.contentType);
    res.end(await register.metrics());
  } else {
    res.statusCode = 404; res.end('not found');
  }
});

const PORT = parseInt(process.env.PORT || '9400', 10);
server.listen(PORT, () => console.log('hr-metrics-bridge on', PORT));
