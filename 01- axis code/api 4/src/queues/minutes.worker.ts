import { Worker, Queue } from 'bullmq';
import fetch from 'node-fetch';
import { PrismaClient } from '@prisma/client';

const connection = { url: process.env.REDIS_URL || 'redis://localhost:6379/0' };
export const minutesQueue = new Queue('minutes', { connection });
const prisma = new PrismaClient();

export const worker = new Worker('minutes', async job => {
  const { title, meetingAt, participants, audioUrl } = job.data;
  // Send audio to AI service
  const res = await fetch(process.env.AI_URL || 'http://localhost:8008/summarize', {
    method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ text: `Audio at ${audioUrl}` })
  });
  const data = await res.json();
  await prisma.meetingMinute.create({ data: { title, meetingAt: new Date(meetingAt), participants, summary: data.summary, audioPath: audioUrl } });
}, { connection });

console.log('[Axis] Minutes worker running');
