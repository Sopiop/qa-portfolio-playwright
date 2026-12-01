import { test, expect } from '../../fixtures';
import { cartItems, customer, checkoutValidationCases, TAX_RATE } from '../../test-data/checkout';

const round2 = (n: number) => Math.round(n * 100) / 100;

test.describe('Checkout', () => {
  test('end-to-end purchase with subtotal, tax and total validation @smoke @regression', async ({
    loggedInInventory,
    cartPage,
    checkoutPage,
  }) => {
    const expectedPrices: number[] = [];
    for (const item of cartItems) {
      expectedPrices.push(await loggedInInventory.getPriceOf(item));
      await loggedInInventory.addToCart(item);
    }

    await loggedInInventory.header.openCart();
    await cartPage.checkout();
    await checkoutPage.fillInfo(customer);

    const summary = await checkoutPage.getSummary();
    const expectedSubtotal = round2(expectedPrices.reduce((sum, p) => sum + p, 0));
    const expectedTax = round2(expectedSubtotal * TAX_RATE);

    expect(summary.itemPrices).toEqual(expectedPrices);
    expect(summary.subtotal).toBe(expectedSubtotal);
    expect(summary.tax).toBe(expectedTax);
    expect(summary.total).toBe(round2(expectedSubtotal + expectedTax));

    await checkoutPage.finish();
    await expect(checkoutPage.completeHeader).toHaveText('Thank you for your order!');
    await expect(cartPage.header.cartBadge).toBeHidden();

    await checkoutPage.backHomeButton.click();
    await loggedInInventory.expectLoaded();
  });

  for (const { title, data, error } of checkoutValidationCases) {
    test(`checkout info form validation: ${title} @regression`, async ({ loggedInInventory, cartPage, checkoutPage }) => {
      await loggedInInventory.addToCart(cartItems[0]);
      await loggedInInventory.header.openCart();
      await cartPage.checkout();

      await checkoutPage.fillInfo(data);

      await expect(checkoutPage.error).toHaveText(error);
    });
  }
});
