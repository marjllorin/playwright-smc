import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { ConfigurableQuantitiesPage } from '../pages/ConfigurableQuantitiesPage';

test.describe.serial('Configurable Quantities Page', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('https://app-ent-test.rs.blss.com.au/rms/#/bos');

    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login('acc', 'raa', 'sfsuper', 'BL$$-Te4m');

    await page.getByRole('link', { name: 'Settings' }).click();
    await page.getByRole('link', { name: 'Configurable Quantities' }).click();
  });

    test('Scenario 1: Sort Configurable Quantities by Description in Ascending Order', async ({ page }) => {
      const configurableQuantitiesPage = new ConfigurableQuantitiesPage(page);

    await configurableQuantitiesPage.verifyConfigurableQuantitiesPageLoaded();
    await configurableQuantitiesPage.sortByDescriptionAscending();

    const descriptions = await configurableQuantitiesPage.getConfigurableQuantityDescriptions();
    const sortedAsc = [...descriptions].sort((a, b) => a.localeCompare(b));

    expect(descriptions).toEqual(sortedAsc);
  });

  test('Scenario 2: Sort Configurable Quantities by Description in Descending Order', async ({ page }) => {
    const configurableQuantitiesPage = new ConfigurableQuantitiesPage(page);

    await configurableQuantitiesPage.verifyConfigurableQuantitiesPageLoaded();
    await configurableQuantitiesPage.sortByDescriptionDescending();

    const descriptions = await configurableQuantitiesPage.getConfigurableQuantityDescriptions();
    const sortedDesc = [...descriptions].sort((a, b) => b.localeCompare(a));

    expect(descriptions).toEqual(sortedDesc);
  });


test('Scenario 3: Reload the Configurable Quantities list', async ({ page }) => {
  const configurableQuantitiesPage = new ConfigurableQuantitiesPage(page);

await configurableQuantitiesPage.verifyConfigurableQuantitiesPageLoaded();

    const beforeReload = await configurableQuantitiesPage.getConfigurableQuantityDescriptions();
    expect(beforeReload.length).toBeGreaterThan(0);

    await configurableQuantitiesPage.reloadConfigurableQuantities();

    const afterReload = await configurableQuantitiesPage.getConfigurableQuantityDescriptions();

    // Order‑independent comparison
    expect([...afterReload].sort()).toEqual([...beforeReload].sort());
  });

test('Scenario 4: Create a new Configurable Quantity', async ({ page }) => {
  const configurableQuantitiesPage = new ConfigurableQuantitiesPage(page);
  await configurableQuantitiesPage.verifyConfigurableQuantitiesPageLoaded();
  await configurableQuantitiesPage.clickAdd();
  await configurableQuantitiesPage.fillConfigurableQuantityForm(
    'testdesc1',
    'testunit1',
    true,
    true
  );

  await configurableQuantitiesPage.saveConfigurableQuantity();
  await configurableQuantitiesPage.expectSuccessMessage();
  await configurableQuantitiesPage.expectCreatePage();
});

test('Scenario 5: Create Configurable Quantities text fields are case-sensitive', async ({ page }) => {
  const configurableQuantitiesPage = new ConfigurableQuantitiesPage(page);
  await configurableQuantitiesPage.verifyConfigurableQuantitiesPageLoaded();
  await configurableQuantitiesPage.clickAdd();
  await configurableQuantitiesPage.fillConfigurableQuantityForm(
    'testdesc3',
    'testunit3',
    true,
    true
  );

  await configurableQuantitiesPage.saveConfigurableQuantity();
  await configurableQuantitiesPage.expectSuccessMessage();
  await configurableQuantitiesPage.expectCreatePage();

  // create another with same description but different case
  await configurableQuantitiesPage.fillConfigurableQuantityForm(
    'TESTDESC3',
    'TESTUNIT3',
    true,
    true
  );
  await configurableQuantitiesPage.saveConfigurableQuantity();
  await configurableQuantitiesPage.expectSuccessMessage();
  await configurableQuantitiesPage.expectCreatePage();

  await configurableQuantitiesPage.clickCancel();  
});

test('Scenario 6: Edit Configurable Quantity details', async ({ page }) => {
  const configurableQuantitiesPage = new ConfigurableQuantitiesPage(page);

  // create
  await configurableQuantitiesPage.clickAdd();
  await configurableQuantitiesPage.fillConfigurableQuantityForm('testdesc2', 'testunit2', false, false);
  await configurableQuantitiesPage.saveConfigurableQuantity();
  await configurableQuantitiesPage.expectCreatePage();
  await configurableQuantitiesPage.clickCancel();
  await configurableQuantitiesPage.expectListPage();

  // edit
  await configurableQuantitiesPage.selectConfigurableQuantityByDescription('testdesc2');
  await configurableQuantitiesPage.clickEdit();

  await configurableQuantitiesPage.fillConfigurableQuantityEditForm('Editeddesc2', 'editunit2', true, false);
  await configurableQuantitiesPage.saveConfigurableQuantity();

  await configurableQuantitiesPage.expectSuccessMessage();
  await configurableQuantitiesPage.expectListPage();
});

test('Scenario 7: Edit Configurable Quantity details - Select Undo button', async ({ page }) => {
  const configurableQuantitiesPage = new ConfigurableQuantitiesPage(page);

  await configurableQuantitiesPage.verifyConfigurableQuantitiesPageLoaded();

  await configurableQuantitiesPage.selectConfigurableQuantityByDescription('Editeddesc2');
  await configurableQuantitiesPage.clickEdit();

  await configurableQuantitiesPage.fillConfigurableQuantityEditForm('testdesc2', 'testunit2', true, true);
  await configurableQuantitiesPage.clickUndo();
  await configurableQuantitiesPage.expectEditPage();

  // Verify form fields reverted back to original values
  await configurableQuantitiesPage.expectFormValues('Editeddesc2', 'editunit2', true, false);

});

test('Scenario 8: Delete Configurable Quantity - Select Cancel button', async ({ page }) => {
  const configurableQuantitiesPage = new ConfigurableQuantitiesPage(page);

  await configurableQuantitiesPage.verifyConfigurableQuantitiesPageLoaded();

  await configurableQuantitiesPage.selectConfigurableQuantityByDescription('testdesc1');
  await configurableQuantitiesPage.clickDelete();
  await configurableQuantitiesPage.cancelDelete();
  await configurableQuantitiesPage.expectListPage();
  
  const descriptions = await configurableQuantitiesPage.getConfigurableQuantityDescriptions();
  expect(descriptions).toContain('testdesc1');

});

test('Scenario 9: Delete Configurable Quantity - Select Delete button', async ({ page }) => {
  const configurableQuantitiesPage = new ConfigurableQuantitiesPage(page);

  await configurableQuantitiesPage.verifyConfigurableQuantitiesPageLoaded();

  await configurableQuantitiesPage.selectConfigurableQuantityByDescription('testdesc1');
  await configurableQuantitiesPage.clickDelete();
  await configurableQuantitiesPage.confirmDelete();
  await configurableQuantitiesPage.expectDeleteSuccessMessage();
  await configurableQuantitiesPage.expectListPage();
});

test('Scenario 10: Delete Configurable Quantity associated with Product', async ({ page }) => {
  const configurableQuantitiesPage = new ConfigurableQuantitiesPage(page);

  await configurableQuantitiesPage.verifyConfigurableQuantitiesPageLoaded();

  await configurableQuantitiesPage.selectConfigurableQuantityByDescription('Weight in Kg');
  await configurableQuantitiesPage.clickDelete();
  await configurableQuantitiesPage.confirmDelete();
  await configurableQuantitiesPage.expectDeleteErrorMessage();
  await configurableQuantitiesPage.expectListPage();
});

test('Scenario 11: Delete multiple Configurable Quantities', async ({ page }) => {
  const configurableQuantitiesPage = new ConfigurableQuantitiesPage(page);

  await configurableQuantitiesPage.verifyConfigurableQuantitiesPageLoaded();

  await configurableQuantitiesPage.selectConfigurableQuantityByDescription('testdesc3');
  await configurableQuantitiesPage.selectConfigurableQuantityByDescription('TESTDESC3');
  await configurableQuantitiesPage.selectConfigurableQuantityByDescription('Editeddesc2');
  await configurableQuantitiesPage.clickDelete();
  await configurableQuantitiesPage.confirmDelete();
  await configurableQuantitiesPage.expectDeleteItemsSuccessMessage();
  await configurableQuantitiesPage.expectListPage();

});
});