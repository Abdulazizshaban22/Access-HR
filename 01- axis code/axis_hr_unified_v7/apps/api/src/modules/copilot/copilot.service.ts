
import { Injectable } from '@nestjs/common';
import OpenAI from 'openai';

@Injectable()
export class CopilotLLMService {
  private openai?: OpenAI;
  private model: string;

  constructor() {
    const key = process.env.OPENAI_API_KEY;
    const baseURL = process.env.OPENAI_BASE_URL; // support Azure or proxy
    const model = process.env.OPENAI_MODEL || 'gpt-4.1-mini';
    this.model = model;
    if (key) {
      this.openai = new OpenAI({ apiKey: key, baseURL });
    }
  }

  async askLLM(prompt: string) {
    if (!this.openai) return null;
    const sys = 'You are HR Copilot for Axis HR. Answer briefly in Arabic unless the user asks otherwise.';
    const r = await this.openai.chat.completions.create({
      model: this.model,
      messages: [
        { role: 'system', content: sys },
        { role: 'user', content: prompt }
      ],
      temperature: 0.3
    });
    return r.choices?.[0]?.message?.content || null;
  }
}
