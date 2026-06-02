import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { DiscountRatesPage } from '../pages/DiscountRatesPage';

test.describe.serial('Discount Rates Page', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('https://app-ent-test.rs.blss.com.au/rms/#/bos');

    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login('acc', 'raa', 'sfsuper', 'BL$$-Te4m');

    await page.getByRole('link', { name: 'Settings' }).click();
    await page.getByRole('link', { name: 'Discount Rates' }).click();
  });

    test('Scenario 1: Sort Discount Rates by Code in Ascending Order', async ({ page }) => {
      const discountRatesPage = new DiscountRatesPage(page);

    await discountRatesPage.verifyDiscountRatesPageLoaded();
    await discountRatesPage.sortByCodeAscending();

    const codes = await discountRatesPage.getDiscountRateCodes();
    const sortedAsc = [...codes].sort((a, b) => a.localeCompare(b));

    expect(codes).toEqual(sortedAsc);
  });

  test('Scenario 2: Sort Discount Rates by Code in Descending Order', async ({ page }) => {
    const discountRatesPage = new DiscountRatesPage(page);

    await discountRatesPage.verifyDiscountRatesPageLoaded();
    await discountRatesPage.sortByCodeDescending();

    const codes = await discountRatesPage.getDiscountRateCodes();
    const sortedDesc = [...codes].sort((a, b) => b.localeCompare(a));

    expect(codes).toEqual(sortedDesc);
  });


test('Scenario 3: Reload the Discount Rates list', async ({ page }) => {
  const discountRatesPage = new DiscountRatesPage(page);

await discountRatesPage.verifyDiscountRatesPageLoaded();

    const beforeReload = await discountRatesPage.getDiscountRateCodes();
    expect(beforeReload.length).toBeGreaterThan(0);

    await discountRatesPage.reloadDiscountRates();

    const afterReload = await discountRatesPage.getDiscountRateCodes();

    // Order‑independent comparison
    expect([...afterReload].sort()).toEqual([...beforeReload].sort());
  });

test('Scenario 4: Create a new Discount Rate', async ({ page }) => {
  const discountRatesPage = new DiscountRatesPage(page);

  await discountRatesPage.verifyDiscountRatesPageLoaded();
  await discountRatesPage.clickAdd();
  await discountRatesPage.fillDiscountRateForm(
    'testcode1',
    'testdescription1',
    '12'
  );

  await discountRatesPage.saveDiscountRate();
  await discountRatesPage.expectSuccessMessage();
  await discountRatesPage.expectCreatePage();
});

test('Scenario 5: Edit Discount Rate details', async ({ page }) => {
  const discountRatesPage = new DiscountRatesPage(page);

  // create
  await discountRatesPage.clickAdd();
  await discountRatesPage.fillDiscountRateForm('code1', 'test desc', '12');
  await discountRatesPage.saveDiscountRate();
  await discountRatesPage.expectCreatePage();
  await discountRatesPage.clickCancel();
  await discountRatesPage.expectListPage();

  // edit
  await discountRatesPage.selectDiscountRateByCode('code1');
  await discountRatesPage.clickEdit();

  await discountRatesPage.fillDiscountRateEditForm('Edited desc', '10');
  await discountRatesPage.saveDiscountRate();

  await discountRatesPage.expectSuccessMessage();
  await discountRatesPage.expectListPage();
});

test('Scenario 6: Delete Discount Rate - Select Cancel button', async ({ page }) => {
  const discountRatesPage = new DiscountRatesPage(page);

  await discountRatesPage.verifyDiscountRatesPageLoaded();

  await discountRatesPage.selectDiscountRateByCode('code1');
  await discountRatesPage.clickDelete();
  await discountRatesPage.cancelDelete();
  await discountRatesPage.expectListPage();
});

test('Scenario 7: Delete Discount Rate - Select Delete button', async ({ page }) => {
  const discountRatesPage = new DiscountRatesPage(page);

  await discountRatesPage.verifyDiscountRatesPageLoaded();

  await discountRatesPage.selectDiscountRateByCode('code1');
  await discountRatesPage.clickDelete();
  await discountRatesPage.confirmDelete();
  await discountRatesPage.expectDeleteSuccessMessage();
  await discountRatesPage.expectListPage();
});

test('Scenario 8: Delete Discount Rate associated with Product', async ({ page }) => {
  const discountRatesPage = new DiscountRatesPage(page);

  await discountRatesPage.verifyDiscountRatesPageLoaded();

  await discountRatesPage.selectDiscountRateByCode('TSTCS-SC2');
  await discountRatesPage.clickDelete();
  await discountRatesPage.confirmDelete();
  await discountRatesPage.expectDeleteErrorMessage();
  await discountRatesPage.expectListPage();
});

});