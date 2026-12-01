import { test, expect } from '../../fixtures';
import type { SortOption } from '../../pages/InventoryPage';
import { users } from '../../test-data/users';

test.describe('Inventory sorting', () => {
  const byName = (a: string, b: string) => a.localeCompare(b);

  const nameCases: { option: SortOption; label: string; compare: (a: string, b: string) => number }[] = [
    { option: 'az', label: 'Name (A to Z)', compare: byName },
    { option: 'za', label: 'Name (Z to A)', compare: (a, b) => byName(b, a) },
  ];

  for (const { option, label, compare } of nameCases) {
    test(`sorts products by ${label} @regression`, async ({ loggedInInventory }) => {
      await loggedInInventory.sortBy(option);

      const names = await loggedInInventory.getNames();
      expect(names).toEqual([...names].sort(compare));
    });
  }

  const priceCases: { option: SortOption; label: string; compare: (a: number, b: number) => number }[] = [
    { option: 'lohi', label: 'Price (low to high)', compare: (a, b) => a - b },
    { option: 'hilo', label: 'Price (high to low)', compare: (a, b) => b - a },
  ];

  for (const { option, label, compare } of priceCases) {
    test(`sorts products by ${label} @smoke @regression`, async ({ loggedInInventory }) => {
      await loggedInInventory.sortBy(option);

      const prices = await loggedInInventory.getPrices();
      expect(prices.length).toBeGreaterThan(1);
      expect(prices).toEqual([...prices].sort(compare));
    });
  }
});

test.describe('Known defects (problem_user)', () => {
  // Documents a real, intentional bug on the demo site. test.fail() keeps the suite green
  // while the defect exists and will flag the test the moment the bug is fixed.
  test('each product shows its own image @regression', async ({ loginPage, inventoryPage }) => {
    test.fail(true, 'Known defect: problem_user sees the same image for every product');

    await loginPage.goto();
    await loginPage.login(users.problem.username, users.problem.password);
    await inventoryPage.expectLoaded();

    const srcs = await inventoryPage.items
      .locator('img.inventory_item_img')
      .evaluateAll((imgs) => imgs.map((img) => img.getAttribute('src')));
    expect(new Set(srcs).size).toBe(srcs.length);
  });
});
