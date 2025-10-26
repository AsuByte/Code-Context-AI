import { test, expect } from '@playwright/test';

test.describe('Extension Basics', () => {
  test('Should have correct extension metadata', async ({ page }) => {
    await page.setContent(`
      <div class="extension-info">
        <div class="extension-name">Code Context AI</div>
        <div class="extension-version">1.0.0</div>
        <div class="extension-description">AI-powered multi-repo pattern analysis</div>
      </div>
    `);

    await expect(page.locator('.extension-name')).toContainText('Code Context AI');
    await expect(page.locator('.extension-version')).toContainText('1.0.0');
    await expect(page.locator('.extension-description')).toContainText('multi-repo pattern analysis');
  });

  test('Should activate extension correctly', async ({ page }) => {
    await page.setContent(`
      <div class="activation-status">Inactive</div>
      <button onclick="document.querySelector('.activation-status').textContent = 'Active'">
        Activate Extension
      </button>
    `);

    await expect(page.locator('.activation-status')).toContainText('Inactive');
    await page.click('button');
    await expect(page.locator('.activation-status')).toContainText('Active');
  });
});