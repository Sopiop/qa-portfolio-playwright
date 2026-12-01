import { test, expect } from '../../fixtures';
import { cartItems } from '../../test-data/checkout';

test.describe('Cart', () => {
  test('adding products updates badge and cart contents @smoke @regression', async ({ loggedInInventory, cartPage }) => {
    for (const item of cartItems) {
      await loggedInInventory.addToCart(item);
    }
    await expect(loggedInInventory.header.cartBadge).toHaveText(String(cartItems.length));

    await loggedInInventory.header.openCart();
    await cartPage.expectLoaded();
    expect(await cartPage.getNames()).toEqual(cartItems);
  });

  test('removing a product from inventory and from cart @regression', async ({ loggedInInventory, cartPage }) => {
    const [first, second] = cartItems;
    await loggedInInventory.addToCart(first);
    await loggedInInventory.addToCart(second);
    await loggedInInventory.removeFromCart(first);
    await expect(loggedInInventory.header.cartBadge).toHaveText('1');

    await loggedInInventory.header.openCart();
    await cartPage.remove(second);

    await expect(cartPage.items).toHaveCount(0);
    await expect(cartPage.header.cartBadge).toBeHidden();
  });

  test('cart persists across navigation @regression', async ({ page, loggedInInventory, cartPage }) => {
    await loggedInInventory.addToCart(cartItems[0]);
    await loggedInInventory.header.openCart();
    await cartPage.continueShoppingButton.click();
    await loggedInInventory.expectLoaded();

    await page.reload();

    await expect(loggedInInventory.header.cartBadge).toHaveText('1');
  });
});
