
import YAML from 'yaml';

export type GenericRow = Record<string, any>;

export function renderFromTemplateConfig(cfgText: string, header: any, employees: any[]) {
  const cfg = YAML.parse(cfgText);
  const fmt = cfg.format || 'tab'; // 'tab' | 'csv' | 'fixed'
  const delimiter = fmt === 'csv' ? ',' : (fmt === 'tab' ? '\t' : '');
  const lines: string[] = [];

  if (cfg.header && Array.isArray(cfg.header)) {
    for (const h of cfg.header) {
      if (fmt === 'fixed') {
        const text = (header[h.field] ?? '').toString();
        const width = h.width || 10;
        lines.push(text.padEnd(width, ' '));
      } else {
        lines.push(`[${h.tag}]${delimiter}${header[h.field] ?? ''}`);
      }
    }
  }
  if (cfg.details && Array.isArray(cfg.details)) {
    for (const e of employees) {
      for (const d of cfg.details) {
        let val = (e[d.field] ?? '').toString();
        if (d.sum) {
          val = (['basic','housing','otherEarnings'].map(k=>+e[k]||0).reduce((a,b)=>a+b,0) - (+e['deductions']||0)).toFixed(2);
        }
        if (fmt === 'fixed') {
          const width = d.width || 10;
          lines.push(val.padEnd(width, ' '));
        } else {
          lines.push(`[${d.tag}]${delimiter}${val}`);
        }
      }
    }
  }
  if (cfg.footer && cfg.footer.tag) {
    lines.push(cfg.footer.tag);
  }
  const content = lines.join('\n') + '\n';
  const mime = fmt === 'csv' ? 'text/csv' : 'text/plain';
  return { content, mime, fileName: cfg.filename || 'WPS_custom.txt' };
}
