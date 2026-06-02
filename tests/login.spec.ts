import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';

test('User can login successfully', async ({ page }) => {
  const loginPage = new LoginPage(page);

  await loginPage.goto();

  await loginPage.login(
    'acc',
    'raa',
    'sfsuper',
    'BL$$-Te4m'
  );

  // Example post-login validation
  await expect(page).not.toHaveURL(/auth\/login/);
});