import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { TaxRatesPage } from '../pages/TaxRatesPage';

test.describe.serial('Tax Rates Page', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('https://app-ent-test.rs.blss.com.au/rms/#/bos');

    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login('acc', 'raa', 'sfsuper', 'BL$$-Te4m');

    await page.getByRole('link', { name: 'Settings' }).click();
    await page.getByRole('link', { name: 'Tax Rates' }).click();
  });

  test('Scenario 1: Sort Tax Rates by Code in Ascending Order', async ({ page }) => {
    const taxRatesPage = new TaxRatesPage(page);

    await taxRatesPage.verifyTaxRatesPageLoaded();
    await taxRatesPage.sortByCodeAscending();

    const codes = await taxRatesPage.getTaxRateCodes();
    const sortedAsc = [...codes].sort((a, b) => a.localeCompare(b));

    expect(codes).toEqual(sortedAsc);
  });

  test('Scenario 2: Sort Tax Rates by Code in Descending Order', async ({ page }) => {
    const taxRatesPage = new TaxRatesPage(page);

    await taxRatesPage.verifyTaxRatesPageLoaded();
    await taxRatesPage.sortByCodeDescending();

    const codes = await taxRatesPage.getTaxRateCodes();
    const sortedDesc = [...codes].sort((a, b) => b.localeCompare(a));

    expect(codes).toEqual(sortedDesc);
  });


test('Scenario 3: Reload the Tax Rates list', async ({ page }) => {
    const taxRatesPage = new TaxRatesPage(page);

    await taxRatesPage.verifyTaxRatesPageLoaded();

    const beforeReload = await taxRatesPage.getTaxRateCodes();
    expect(beforeReload.length).toBeGreaterThan(0);

    await taxRatesPage.reloadTaxRates();

    const afterReload = await taxRatesPage.getTaxRateCodes();

    // Order‑independent comparison
    expect([...afterReload].sort()).toEqual([...beforeReload].sort());
  });

test('Scenario 4: Create a new Tax Rate', async ({ page }) => {
  const taxRatesPage = new TaxRatesPage(page);

  await taxRatesPage.verifyTaxRatesPageLoaded();
  await taxRatesPage.clickAdd();
  await taxRatesPage.fillTaxRateForm(
    'testcode1',
    'testdescription1',
    '12'
  );

  await taxRatesPage.saveTaxRate();
  await taxRatesPage.expectSuccessMessage();
  await taxRatesPage.expectCreatePage();
});

test('Scenario 5: Edit Tax Rate details', async ({ page }) => {
  const taxRatesPage = new TaxRatesPage(page);

  // create
  await taxRatesPage.clickAdd();
  await taxRatesPage.fillTaxRateForm('testcode2', 'test desc', '12');
  await taxRatesPage.saveTaxRate();
  await taxRatesPage.expectCreatePage();
  await taxRatesPage.clickCancel();
  await taxRatesPage.expectListPage();

  // edit
  await taxRatesPage.selectTaxRateByCode('testcode2');
  await taxRatesPage.clickEdit();

  await taxRatesPage.fillTaxRateEditForm('Edited desc', '10');
  await taxRatesPage.saveTaxRate();

  await taxRatesPage.expectSuccessMessage();
  await taxRatesPage.expectListPage();
});

test('Scenario 6: Delete Tax Rate - Select Cancel button', async ({ page }) => {
  const taxRatesPage = new TaxRatesPage(page);

  await taxRatesPage.verifyTaxRatesPageLoaded();

  await taxRatesPage.selectTaxRateByCode('testcode2');
  await taxRatesPage.clickDelete();
  await taxRatesPage.cancelDelete();
  await taxRatesPage.expectListPage();
});

test('Scenario 7: Delete Tax Rate - Select Delete button', async ({ page }) => {
  const taxRatesPage = new TaxRatesPage(page);

  await taxRatesPage.verifyTaxRatesPageLoaded();

  await taxRatesPage.selectTaxRateByCode('testcode2');
  await taxRatesPage.clickDelete();
  await taxRatesPage.confirmDelete();
  await taxRatesPage.expectDeleteSuccessMessage();
  await taxRatesPage.expectListPage();
});

test('Scenario 8: Delete Tax Rate associated with Product', async ({ page }) => {
  const taxRatesPage = new TaxRatesPage(page);

  await taxRatesPage.verifyTaxRatesPageLoaded();

  await taxRatesPage.selectTaxRateByCode('TSTCS-12');
  await taxRatesPage.clickDelete();
  await taxRatesPage.confirmDelete();
  await taxRatesPage.expectDeleteErrorMessage();
  await taxRatesPage.expectListPage();
});

});