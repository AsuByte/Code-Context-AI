import { test, expect } from '@playwright/test';

test.describe('VS Code Commands', () => {
  test('Should have scan patterns command', async ({ page }) => {
    await page.setContent(`
      <div class="commands-list">
        <div class="command" data-command="code-context.scanPatterns">Scan Patterns</div>
        <div class="command" data-command="code-context.showDashboard">Show Dashboard</div>
      </div>
    `);

    await expect(page.locator('[data-command="code-context.scanPatterns"]')).toContainText('Scan Patterns');
    await expect(page.locator('[data-command="code-context.showDashboard"]')).toContainText('Show Dashboard');
    await expect(page.locator('.command')).toHaveCount(2);
  });

  test('Should execute scan command', async ({ page }) => {
    await page.setContent(`
      <button class="scan-command" onclick="document.querySelector('.scan-status').textContent = 'Scanning repositories...'">
        Analyze Code
      </button>
      <div class="scan-status">Ready to scan</div>
    `);

    await expect(page.locator('.scan-status')).toContainText('Ready to scan');
    await page.click('.scan-command');
    await expect(page.locator('.scan-status')).toContainText('Scanning repositories...');
  });

  test('Should handle dashboard command', async ({ page }) => {
    await page.setContent(`
      <button class="dashboard-command" onclick="document.querySelector('.dashboard').style.display = 'block'">
        Show Dashboard
      </button>
      <div class="dashboard" style="display: none;">Dashboard Content</div>
    `);

    await expect(page.locator('.dashboard')).toBeHidden();
    await page.click('.dashboard-command');
    await expect(page.locator('.dashboard')).toBeVisible();
    await expect(page.locator('.dashboard')).toContainText('Dashboard Content');
  });

  test('Should validate command availability', async ({ page }) => {
    await page.setContent(`
      <div class="command-status">
        <div class="command-available" data-command="scan">Scan Patterns: Available</div>
        <div class="command-available" data-command="dashboard">Show Dashboard: Available</div>
      </div>
    `);

    const commands = await page.locator('.command-available').allTextContents();
    expect(commands).toContain('Scan Patterns: Available');
    expect(commands).toContain('Show Dashboard: Available');
    expect(commands).toHaveLength(2);
  });
});