export const customer = {
  firstName: 'Jane',
  lastName: 'Tester',
  postalCode: '0101',
};

/** Sauce Demo applies a flat 8% tax on the item subtotal. */
export const TAX_RATE = 0.08;

export const cartItems = ['Sauce Labs Backpack', 'Sauce Labs Bike Light', 'Sauce Labs Onesie'];

export const checkoutValidationCases = [
  { title: 'missing first name', data: { ...customer, firstName: '' }, error: 'Error: First Name is required' },
  { title: 'missing last name', data: { ...customer, lastName: '' }, error: 'Error: Last Name is required' },
  { title: 'missing postal code', data: { ...customer, postalCode: '' }, error: 'Error: Postal Code is required' },
];
