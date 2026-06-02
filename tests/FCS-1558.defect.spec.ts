import { test, expect } from '@playwright/test';

test.describe('DEFECT: Default barcode removed without replacement', () => {

  test('Should not allow removing default barcode without selecting a new one', async ({ page }) => {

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

    //Search for Product
    await page
      .getByPlaceholder('Enter either Product Code/Barcode/Description')
      .fill('tstprod01');

    await page.getByRole('button', { name: 'Search' }).click();

    const resultCell = page.locator(
      '[taid="products-index--datagrid--body--item-0--barcode-column"]'
    );

    await expect(resultCell).toBeVisible();
    await resultCell.click();

    //Open Edit Product
    await page.click(
      '[taid="products-index--datagrid--top-actionbar--edit-button"]'
    );

    //Navigate to Selling Info
    await page.getByRole('link', { name: 'Selling Info' }).click();

    //Edit Barcode Inline
    await page.getByRole('button', { name: 'Edit Inline' }).click();

    //Verify default barcode cannot be deselected
    const defaultBarcodeRadio = page.locator(
      '[taid="products-edit--panel--selling-info-pane--barcodes-datagrid-inline-editing-section--datagrid--body--item-0--default-column--default-applied-field"] input[type="radio"]'
    );

    // Ensure it starts checked
    await expect(defaultBarcodeRadio).toBeChecked();

    // Attempt to "deselect" it by clicking again
    await defaultBarcodeRadio.click();

    // VERIFY: It must remain checked
    await expect(defaultBarcodeRadio).toBeChecked();
  });
});