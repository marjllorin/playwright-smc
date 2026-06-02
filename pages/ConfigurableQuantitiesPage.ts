import { expect, Page, Locator } from '@playwright/test';

export class ConfigurableQuantitiesPage {
  readonly page: Page;
  readonly pageTitle: Locator;
  readonly reloadButton: Locator;
  readonly gridRows: Locator;
  readonly basicInfoSection: Locator;
  readonly descriptionHeader: Locator;
  readonly unitDescriptionHeader: Locator; 
  readonly addButton: Locator;
  readonly saveButton: Locator;
  readonly editButton: Locator;
  readonly deleteButton: Locator;
  readonly cancelButton: Locator;
  readonly undoButton: Locator;
  
  readonly descriptionInput: Locator;
  readonly unitDescriptionInput: Locator;
  readonly allowDecimalCheckbox: Locator;
  readonly promptForQtyCheckbox: Locator;

  readonly deleteModal: Locator;
  readonly cancelDeleteButton: Locator;
  readonly confirmDeleteButton: Locator;

  readonly successMessage: Locator;
  readonly deleteSuccessMessage: Locator;
  readonly deleteItemsSuccessMessage: Locator;
  readonly deleteErrorMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    this.pageTitle = page.getByRole('heading', { name: 'Configurable Quantities' });
    this.basicInfoSection = page.locator('[taid="panel--panel--basic-information-section"]');
    this.descriptionHeader = page.locator('[taid="datagrid--header--description-column"]');
    this.unitDescriptionHeader = page.locator('[taid="datagrid--header--unit-description-column"]');
    this.reloadButton = page.locator('[taid="datagrid--TBI--reload-button"]').first();    
    this.addButton = page.locator('[taid="configurable-quantities-index--add-button"]');
    this.saveButton = page.locator('form [taid="panel--panel--save-button"]').last();
    this.cancelButton = page.locator('[taid="panel--panel--cancel-button"]').first();
    this.editButton = page.locator('[taid="datagrid--TBI--edit-button"]').first();
    this.deleteButton = page.locator('[taid="datagrid--TBI--delete-button"]').first();
    this.undoButton = page.locator('[taid="panel--panel--undo-button"]').first();

    this.descriptionInput = this.basicInfoSection.getByLabel('Description', { exact: true });
    this.unitDescriptionInput = this.basicInfoSection.getByLabel('Unit Description');

    this.allowDecimalCheckbox = this.basicInfoSection.getByRole('checkbox', {name: 'Allow Decimal Quantity',});
    this.promptForQtyCheckbox = this.basicInfoSection.getByRole('checkbox', {name: 'Prompt For Quantity',});


    this.successMessage = page.getByText('Success Your changes have been saved successfully');
    this.deleteSuccessMessage = page.getByText('Success Your selected record has been deleted successfully');
    this.deleteItemsSuccessMessage = page.getByText('Success Your selected records have been deleted successfully');
    this.deleteErrorMessage = page.getByText('Error Configurable quantity cannot be deleted, it is associated with a product.');
    //prefix match for dynamic row IDs
    this.gridRows = page.locator('[taid^="datagrid--body--item-"]');

    
    this.deleteModal = page.getByText('Delete Are you sure?', { exact: false });
    this.cancelDeleteButton = page.locator('[taid="delete-modal--cancel-button"]');
    this.confirmDeleteButton = page.locator('[taid="delete-modal--delete-button"]');

  }

  //Page validation
  async verifyConfigurableQuantitiesPageLoaded(): Promise<void> {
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
  async reloadConfigurableQuantities(): Promise<void> {
    await Promise.all([
      this.page.waitForLoadState('networkidle'),
      this.reloadButton.click(),
    ]);
    await expect(this.gridRows.first()).toBeVisible();
  }

  //Sorting
  async sortByDescriptionAscending(): Promise<void> {
    const descriptionHeaderClass = await this.descriptionHeader.getAttribute('class');
    
    // Click to sort if not already ascending
    if (descriptionHeaderClass?.includes('asc')) {
      await this.descriptionHeader.click();
      await this.descriptionHeader.click();
    } else if (!descriptionHeaderClass?.includes('desc')) {
      await this.descriptionHeader.click();
    }
    
    await this.page.waitForLoadState('networkidle');
  }

  async sortByDescriptionDescending(): Promise<void> {
    // First click to toggle from current state
    await this.descriptionHeader.click();
    await this.page.waitForLoadState('networkidle');
    
    const descriptionHeaderClass = await this.descriptionHeader.getAttribute('class');
    
    // If still not descending, click again to reach descending state
    if (!descriptionHeaderClass?.includes('desc')) {
      await this.descriptionHeader.click();
      await this.page.waitForLoadState('networkidle');
    }
  }

  async sortByDescription(): Promise<void> {
    await this.descriptionHeader.click();
    await this.page.waitForLoadState('networkidle');
  }

  //Read descriptions
  async getConfigurableQuantityDescriptions(): Promise<string[]> {
    const descriptions = await this.page
      .locator('[taid="datagrid--body"] [taid$="--description-column"] span')
      .allTextContents();

    return descriptions.map(d => d.trim());
  }


  async getConfigurableQuantityRowByDescription(description: string) {
    return this.gridRows
      .locator('[taid$="--description-column"]')
      .getByText(description, { exact: true })
      .locator('xpath=ancestor::*[@taid[starts-with(., "datagrid--body--item-")]]');
  }


  async selectConfigurableQuantityByDescription(description: string): Promise<void> {
    const descriptionCell = this.gridRows
      .locator('[taid$="--description-column"]')
      .getByText(description, { exact: true });

    await expect(descriptionCell).toHaveCount(1);
    await expect(descriptionCell.first()).toBeVisible();

    await descriptionCell.first().click();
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

  async clickUndo(): Promise<void> {
    await this.undoButton.click();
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

  
  async setCheckbox(locator: Locator, value: boolean): Promise<void> {
    await expect(locator).toBeVisible();
    await expect(locator).toBeEnabled();

    if (value) {
      await locator.check();
    } else {
      await locator.uncheck();
    }
  }


  async setAllowDecimal(value: boolean): Promise<void> {
    await this.setCheckbox(this.allowDecimalCheckbox, value);
  }

  async setPromptForQuantity(value: boolean): Promise<void> {
    await this.setCheckbox(this.promptForQtyCheckbox, value);
  }


  async fillConfigurableQuantityForm(description: string, unitDescription: string, allowDecimalQty: boolean, promptForQty: boolean): Promise<void> {
    await this.descriptionInput.fill(description);
    await this.unitDescriptionInput.fill(unitDescription);
    await this.setAllowDecimal(allowDecimalQty);
    await this.setPromptForQuantity(promptForQty);
  }
  
  async fillConfigurableQuantityEditForm(description: string, unitDescription: string, allowDecimalQty: boolean, promptForQty: boolean): Promise<void> {
    await this.descriptionInput.fill(description);
    await this.unitDescriptionInput.fill(unitDescription);
    await this.setAllowDecimal(allowDecimalQty);
    await this.setPromptForQuantity(promptForQty);
  }

  
async saveConfigurableQuantity(): Promise<void> {
  await expect(this.saveButton).toBeEnabled();
  await this.saveButton.click();
}

async expectFormValues(description: string, unit: string, allowDecimal: boolean, promptQuantity: boolean): Promise<void> {
  await expect(this.descriptionInput).toHaveValue(description);
  await expect(this.unitDescriptionInput).toHaveValue(unit);

  if (allowDecimal) {
    await expect(this.allowDecimalCheckbox).toBeChecked();
  } else {
    await expect(this.allowDecimalCheckbox).not.toBeChecked();
  }

  if (promptQuantity) {
    await expect(this.promptForQtyCheckbox).toBeChecked();
  } else {
    await expect(this.promptForQtyCheckbox).not.toBeChecked();
  }
}
 
  async expectSuccessMessage(): Promise<void> {
    await expect(this.successMessage).toBeVisible({ timeout: 10000 });
  }

  async expectDeleteSuccessMessage(): Promise<void> {
    await expect(this.deleteSuccessMessage).toBeVisible();
  }

  async expectDeleteItemsSuccessMessage(): Promise<void> {
    await expect(this.deleteItemsSuccessMessage).toBeVisible();
  }  

  async expectDeleteErrorMessage(): Promise<void> {
    await expect(this.deleteErrorMessage).toBeVisible();
  }  

}