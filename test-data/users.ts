/**
 * Public demo credentials published on https://www.saucedemo.com itself.
 * They are not secrets, so they live in test data. Real credentials would go to .env / CI secrets.
 */
export const PASSWORD = process.env.SAUCE_PASSWORD ?? 'secret_sauce';

export const users = {
  standard: { username: 'standard_user', password: PASSWORD },
  lockedOut: { username: 'locked_out_user', password: PASSWORD },
  problem: { username: 'problem_user', password: PASSWORD },
} as const;

export interface NegativeLoginCase {
  title: string;
  username: string;
  password: string;
  expectedError: string;
}

export const negativeLoginCases: NegativeLoginCase[] = [
  {
    title: 'locked out user',
    username: users.lockedOut.username,
    password: PASSWORD,
    expectedError: 'Epic sadface: Sorry, this user has been locked out.',
  },
  {
    title: 'wrong password',
    username: users.standard.username,
    password: 'wrong_password',
    expectedError: 'Epic sadface: Username and password do not match any user in this service',
  },
  {
    title: 'unknown user',
    username: 'no_such_user',
    password: PASSWORD,
    expectedError: 'Epic sadface: Username and password do not match any user in this service',
  },
  {
    title: 'empty username',
    username: '',
    password: PASSWORD,
    expectedError: 'Epic sadface: Username is required',
  },
  {
    title: 'empty password',
    username: users.standard.username,
    password: '',
    expectedError: 'Epic sadface: Password is required',
  },
];
