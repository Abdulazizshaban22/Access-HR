import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const PAGES = ['/', '/hr/planner', '/hr/minutes/upload', '/studio/attendance', '/studio/forecast', '/studio/absence', '/studio/turnover', '/studio/recruiting'];

for (const url of PAGES) {
  test(`a11y: ${url}`, async ({ page }) => {
    await page.goto('http://localhost:3000' + url);
    const accessibilityScanResults = await new AxeBuilder({ page }).analyze();
    expect(accessibilityScanResults.violations).toEqual([]);
  });
}
