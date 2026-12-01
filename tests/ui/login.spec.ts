import { test, expect } from '../../fixtures';
import { users, negativeLoginCases } from '../../test-data/users';

test.describe('Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('standard user can log in and lands on inventory @smoke @regression', async ({ loginPage, inventoryPage }) => {
    await loginPage.login(users.standard.username, users.standard.password);

    await inventoryPage.expectLoaded();
    await expect(inventoryPage.items).toHaveCount(6);
  });

  for (const { title, username, password, expectedError } of negativeLoginCases) {
    test(`login is rejected: ${title} @regression`, async ({ page, loginPage }) => {
      await loginPage.login(username, password);

      await loginPage.expectError(expectedError);
      await expect(page).not.toHaveURL(/inventory/);
    });
  }

  test('protected page redirects anonymous user to login @regression', async ({ page, loginPage }) => {
    await page.goto('/inventory.html');

    await loginPage.expectError("Epic sadface: You can only access '/inventory.html' when you are logged in.");
  });

  test('user can log out and session is cleared @smoke @regression', async ({ page, loginPage, inventoryPage }) => {
    await loginPage.login(users.standard.username, users.standard.password);
    await inventoryPage.expectLoaded();

    await inventoryPage.header.logout();

    await expect(loginPage.loginButton).toBeVisible();
    await page.goto('/inventory.html');
    await expect(loginPage.error).toContainText('when you are logged in');
  });
});
