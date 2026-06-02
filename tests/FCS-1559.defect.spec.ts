import { test, expect } from '@playwright/test';

test.describe('DEFECT: Unsaved changes alert appears after selecting the Back button on Product Modifier Groups tab', () => {

  test('Product Page screen should be displayed without displaying the any alert messages', async ({ page }) => {

    //Login to SMC
    await page.goto('https://app-ent-test.rs.blss.com.au/rms');

    await page.getByPlaceholder('Channel').fill('acc');
    await page.getByPlaceholder('Retailer').fill('raa');
    await page.getByPlaceholder('Username').fill('sfsuper');
    await page.getByPlaceholder('Password').fill('BL$$-Te4m');

    await page.getByRole('button', { name: /login/i }).click();
    await expect(page).toHaveURL(/rms/i);
    
    //Navigate to Products
    await page.getByRole('link', { name: 'Products' }).click();

    //Search for a product
    await page
      .getByPlaceholder('Enter either Product Code/Barcode/Description')
      .fill('tstprod01');

    await page.getByRole('button', { name: 'Search' }).click();

    const resultCell = page.locator(
      '[taid="products-index--datagrid--body--item-0--barcode-column"]'
    );

    await expect(resultCell).toBeVisible();
    await resultCell.click();

    //Open Edit Products page
    await page.click(
      '[taid="products-index--datagrid--top-actionbar--edit-button"]'
    );

    //Navigate to Modifier Groups
    await page.getByRole('link', { name: 'Modifier Groups' }).click();

    //click modifier group
      const modifierGroupCell = page
      .locator('td.modifier-group-column')
      .locator('span', { hasText: 'TSTCS Modifier Groups' });

      await modifierGroupCell.click();

    //click edit button
      await page.click('[taid="products-edit--panel--modifier-groups-pane--modifier-groups-datagrid-section--datagrid--top-actionbar--edit-button"]');
  
    //click modifier group comboboxg
       const dropdown = page.locator('.ember-power-select-selected-item');
    await dropdown.click();

    //serach modifier group
    const searchInput = page.getByRole('combobox');
    await searchInput.fill('%');

    //select modifier group
      const option = page.getByRole('option');
    await option.click();

    //saving the changes
      await page.click('[taid="products-edit--panel--modifier-groups-pane--modifier-groups-datagrid-section--panel--save-button"]');
  
    });
});