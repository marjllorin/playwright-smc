
import { Page, Locator, expect } from '@playwright/test';

export class LoginPage {
  readonly page: Page;

  // Locators
  readonly channelInput: Locator;
  readonly retailerInput: Locator;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.channelInput = page.locator('#login--channel-id');
    this.retailerInput = page.locator('#login--retailer-id');
    this.usernameInput = page.locator('#login--username');
    this.passwordInput = page.locator('#login--password');
    this.loginButton = page.locator('#login--login-button');
  }

  async goto() {
    await this.page.goto('https://app-ent-test.rs.blss.com.au/rms/#/auth/login');
  }

  async login(
    channel: string,
    retailer: string,
    username: string,
    password: string
  ) {
    await this.channelInput.fill(channel);
    await this.retailerInput.fill(retailer);
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }
}
