import { expect, Page, Locator } from '@playwright/test';

export class DiscountRatesPage {
  readonly page: Page;
  readonly pageTitle: Locator;
  readonly reloadButton: Locator;
  readonly gridRows: Locator;
  readonly codeHeader: Locator;
  readonly descriptionHeader: Locator; 
  readonly addButton: Locator;
  readonly saveButton: Locator;
  readonly editButton: Locator;
  readonly deleteButton: Locator;
  readonly cancelButton: Locator;
  
  readonly codeInput: Locator;
  readonly descriptionInput: Locator;
  readonly discountRateInput: Locator;

  readonly deleteModal: Locator;
  readonly cancelDeleteButton: Locator;
  readonly confirmDeleteButton: Locator;

  readonly successMessage: Locator;
  readonly deleteSuccessMessage: Locator;
  readonly deleteErrorMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    this.pageTitle = page.getByRole('heading', { name: 'Discount Rates' });
    this.codeHeader = page.locator('[taid="datagrid--header--code-column"]');
    this.descriptionHeader = page.locator('[taid="datagrid--header--description-column"]');
    this.reloadButton = page.locator('[taid="datagrid--TBI--reload-button"]').first();    
    this.addButton = page.locator('[taid="discount-rates-index--add-button"]');
    this.saveButton = page.locator('form').locator('[taid="panel--panel--save-button"]').first();
    this.cancelButton = page.locator('form').locator('[taid="panel--panel--cancel-button"]').first();
    this.editButton = page.locator('[taid="datagrid--TBI--edit-button"]').first();
    this.deleteButton = page.locator('[taid="datagrid--TBI--delete-button"]').first();
    
    this.codeInput = page.getByRole('textbox', { name: 'Code' });
    this.descriptionInput = page.getByRole('textbox', { name: 'Description' });
    this.discountRateInput = page.getByRole('textbox', { name: 'Discount Rate' });

    this.successMessage = page.getByText('Success Your changes have been saved successfully');
    this.deleteSuccessMessage = page.getByText('Success Your selected record has been deleted successfully');
    this.deleteErrorMessage = page.getByText('Error Discount rate cannot be deleted, it is associated with a product.');
    //prefix match for dynamic row IDs
    this.gridRows = page.locator('[taid^="datagrid--body--item-"]');

    
    this.deleteModal = page.getByText('Delete Are you sure?', { exact: false });
    this.cancelDeleteButton = page.locator('[taid="delete-modal--cancel-button"]');
    this.confirmDeleteButton = page.locator('[taid="delete-modal--delete-button"]');

  }

  //Page validation
  async verifyDiscountRatesPageLoaded(): Promise<void> {
    await expect(this.pageTitle).toBeVisible();

    //must be NOT zero
    await expect(this.gridRows).not.toHaveCount(0);
  }

  async expectListPage(): Promise<void> {
    await expect(this.page.getByRole('heading', { name: 'List' })).toBeVisible();
  }

  async expectCreatePage(): Promise<void> {
    await expect(this.page.getByRole('heading', { name: 'Create' })).toBeVisible();
  }

  async expectEditPage(): Promise<void> {
    await expect(this.page.getByRole('heading', { name: 'Edit' })).toBeVisible();
  }

  //Reload
  async reloadDiscountRates(): Promise<void> {
    await Promise.all([
      this.page.waitForLoadState('networkidle'),
      this.reloadButton.click(),
    ]);
    await expect(this.gridRows.first()).toBeVisible();
  }

  //Sorting
  async sortByCodeAscending(): Promise<void> {
    const codeHeaderClass = await this.codeHeader.getAttribute('class');
    
    // Click to sort if not already ascending
    if (codeHeaderClass?.includes('desc')) {
      await this.codeHeader.click();
    } else if (!codeHeaderClass?.includes('asc')) {
      await this.codeHeader.click();
    }
    
    await this.page.waitForLoadState('networkidle');
  }

  async sortByCodeDescending(): Promise<void> {
    // First click to toggle from current state
    await this.codeHeader.click();
    await this.codeHeader.click();
    await this.page.waitForLoadState('networkidle');
    
    const codeHeaderClass = await this.codeHeader.getAttribute('class');
    
    // If still not descending, click again to reach descending state
    if (!codeHeaderClass?.includes('desc')) {
      await this.codeHeader.click();
      await this.page.waitForLoadState('networkidle');
    }
  }

  async sortByCode(): Promise<void> {
    await this.codeHeader.click();
    await this.page.waitForLoadState('networkidle');
  }

  //Read codes
  async getDiscountRateCodes(): Promise<string[]> {
    const codes = await this.page
      .locator('[taid="datagrid--body"] [taid$="--code-column"] span')
      .allTextContents();

    return codes.map(c => c.trim());
  }

  async getDiscountRateRowByCode(code: string) {
    return this.gridRows
      .locator('[taid$="--code-column"]')
      .getByText(code, { exact: true })
      .locator('xpath=ancestor::*[@taid[starts-with(., "datagrid--body--item-")]]');
  }

  async selectDiscountRateByCode(code: string): Promise<void> {
    const codeCell = this.gridRows
      .locator('[taid$="--code-column"]')
      .getByText(code, { exact: true });

    await expect(codeCell).toBeVisible();
    await codeCell.click();
  }

  async clickAdd(): Promise<void> {
    await this.addButton.click();
    await this.expectCreatePage();
  }

  async clickEdit(): Promise<void> {
    await expect(this.editButton).toBeVisible();
    await expect(this.editButton).toBeEnabled();
    await this.editButton.click();
    await this.expectEditPage();
  }

  async clickCancel(): Promise<void> {
    await this.cancelButton.click();
    await this.expectListPage();
  }
  
  async clickDelete(): Promise<void> {
    await expect(this.deleteButton).toBeVisible();
    await expect(this.deleteButton).toBeEnabled();
    await this.deleteButton.click();
    await expect(this.deleteModal).toBeVisible();
  }
  
  async cancelDelete(): Promise<void> {
  await expect(this.cancelDeleteButton).toBeVisible();
  await expect(this.cancelDeleteButton).toBeEnabled();

  await this.cancelDeleteButton.click();

  await expect(this.deleteModal).not.toBeVisible();
}

async confirmDelete(): Promise<void> {
  await expect(this.confirmDeleteButton).toBeEnabled();
  await this.confirmDeleteButton.click();
}

  async fillDiscountRateForm(
    code: string,
    description: string,
    discountRate: string
  ): Promise<void> {
    await this.codeInput.fill(code);
    await this.descriptionInput.fill(description);
    await this.discountRateInput.fill(discountRate);
  }
  
async fillDiscountRateEditForm(description: string, discountRate: string): Promise<void> {
  await this.descriptionInput.fill(description);
  await this.discountRateInput.fill(discountRate);
}

  
async saveDiscountRate(): Promise<void> {
  await expect(this.saveButton).toBeEnabled();
  await this.saveButton.click();
}
 
  async expectSuccessMessage(): Promise<void> {
    await expect(this.successMessage).toBeVisible();
  }

  async expectDeleteSuccessMessage(): Promise<void> {
    await expect(this.deleteSuccessMessage).toBeVisible();
  }

  async expectDeleteErrorMessage(): Promise<void> {
    await expect(this.deleteErrorMessage).toBeVisible();
  }  

}