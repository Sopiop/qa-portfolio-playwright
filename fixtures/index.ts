import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { BookingClient } from '../api/BookingClient';
import { users } from '../test-data/users';
import { ADMIN } from '../test-data/bookings';

type UiFixtures = {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  /** Inventory page with standard_user already logged in. */
  loggedInInventory: InventoryPage;
};

type ApiFixtures = {
  bookingApi: BookingClient;
  authToken: string;
};

export const test = base.extend<UiFixtures & ApiFixtures>({
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  inventoryPage: async ({ page }, use) => use(new InventoryPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  checkoutPage: async ({ page }, use) => use(new CheckoutPage(page)),

  loggedInInventory: async ({ loginPage, inventoryPage }, use) => {
    await loginPage.goto();
    await loginPage.login(users.standard.username, users.standard.password);
    await inventoryPage.expectLoaded();
    await use(inventoryPage);
  },

  bookingApi: async ({ request }, use) => use(new BookingClient(request)),

  authToken: async ({ bookingApi }, use) => {
    const { token } = await bookingApi.createToken(ADMIN.username, ADMIN.password);
    expect(token, 'auth token should be issued for valid credentials').toBeTruthy();
    await use(token!);
  },
});

export { expect };
