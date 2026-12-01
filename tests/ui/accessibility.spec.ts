import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '../../fixtures';

test.describe('Accessibility', () => {
  test('login page has no critical WCAG 2.1 A/AA violations @regression', async ({ page, loginPage }, testInfo) => {
    await loginPage.goto();

    // @axe-core/playwright is typed against its own playwright-core version; the runtime Page is compatible.
    const results = await new AxeBuilder({ page: page as unknown as ConstructorParameters<typeof AxeBuilder>[0]['page'] }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();

    await testInfo.attach('axe-results', {
      body: JSON.stringify(results.violations, null, 2),
      contentType: 'application/json',
    });

    const critical = results.violations.filter((v) => v.impact === 'critical');
    expect(critical.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
  });
});
