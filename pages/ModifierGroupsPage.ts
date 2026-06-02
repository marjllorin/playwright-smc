import { expect, Locator, Page } from '@playwright/test';

export class ModifierGroupsPage {
  readonly page: Page;
  readonly pageTitle: Locator;
  readonly searchPanel: Locator;
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly clearButton: Locator;
  readonly gridRows: Locator;
  readonly addButton: Locator;
  readonly editButton: Locator;
  readonly deleteButton: Locator;
  readonly cancelButton: Locator;
  readonly saveButton: Locator;
  readonly undoButton: Locator;
  readonly saveMemberButton: Locator;
  readonly backButton: Locator;
  readonly addMemberButton: Locator;
  readonly nameInput: Locator;
  readonly descriptionInput: Locator;
  readonly minimumSelectionInput: Locator;
  readonly maximumSelectionInput: Locator;

  readonly successMessage: Locator;
  readonly deleteSuccessMessage: Locator;
  readonly deleteErrorMessage: Locator;
  readonly deleteModal: Locator;
  readonly cancelDeleteButton: Locator;
  readonly confirmDeleteButton: Locator;
  readonly confirmUnsavedChangesMessage: Locator;
  readonly confirmNoChangesButton: Locator;
  readonly confirmYesChangesButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.pageTitle = page.getByRole('heading', { name: 'Modifier Groups' });
    this.searchPanel = page.locator('[taid="datagrid--searchbar--search-panel"]');
    this.searchInput = this.searchPanel.getByRole('textbox', { name: 'Name' });
    this.searchButton = page.locator('[taid="datagrid--searchbar--search-panel--search-button"]').first();
    this.clearButton = page.locator('[taid="datagrid--searchbar--search-panel--clear-button"]').first();

    this.gridRows = page.locator('[taid^="datagrid--body--item-"]');
    this.addButton = page.locator('[taid="modifier-groups-index--add-button"]');
    this.editButton = page.locator('[taid="datagrid--TBI--edit-button"]').first();
    this.deleteButton = page.locator('[taid="datagrid--TBI--delete-button"]');
    this.cancelButton = page.locator('[taid="panel--cancel-button"]').first();
    this.saveButton = page.locator('[taid="panel--basic-information-form-single-section--panel--save-button"]');
    this.undoButton = page.getByRole('button', { name: 'Undo' });
    this.saveMemberButton = page.locator('[taid="panel--members-datagrid-section--panel--save-button"]');
    this.backButton = page.locator('[taid="panel--back-button"]').first();
    this.addMemberButton = page.locator('[taid="panel--members-datagrid-section--datagrid--top-actionbar--add-button"]');

    const formPanel = page.locator('[taid="panel--basic-information-form-single-section--panel"]');
    this.nameInput = formPanel.getByRole('textbox', { name: 'Name' });
    this.descriptionInput = formPanel.getByRole('textbox', { name: 'Description' });
    this.minimumSelectionInput = formPanel.getByRole('textbox', { name: 'Minimum Selection' });
    this.maximumSelectionInput = formPanel.getByRole('textbox', { name: 'Maximum Selection' });

    this.successMessage = page.getByText('Success Your changes have been saved successfully');
    this.deleteSuccessMessage = page.getByText('Success Your selected record has been deleted successfully');
    this.deleteErrorMessage = page.getByText('cannot be deleted', { exact: false });
    this.deleteModal = page.getByText('Delete Are you sure?', { exact: false });
    this.cancelDeleteButton = page.locator('[taid="delete-modal--cancel-button"]');
    this.confirmDeleteButton = page.locator('[taid="delete-modal--delete-button"]');
    this.confirmUnsavedChangesMessage = page.getByText('You have unsaved changes that will be lost. Do you want to continue?');
    this.confirmNoChangesButton = page.locator('[taid="confirm-modal--no-button"]');
    this.confirmYesChangesButton = page.locator('[taid="confirm-modal--yes-button"]');
  }

  async verifyModifierGroupsPageLoaded(): Promise<void> {
    await expect(this.pageTitle).toBeVisible();
    // await expect(this.gridRows).not.toHaveCount(0);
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

  async searchByName(name: string): Promise<void> {
    await this.searchInput.fill(name);
    await Promise.all([
      this.page.waitForLoadState('networkidle'),
      this.searchButton.click(),
    ]);
  }

  async clearSearch(): Promise<void> {
    await this.clearButton.click();
    await this.page.waitForLoadState('networkidle');
  }

  async getModifierGroupNames(): Promise<string[]> {
    const names = await this.page
      .locator('[taid="datagrid--body"] [taid$="--name-column"] span')
      .allTextContents();

    return names.map((name) => name.trim()).filter(Boolean);
  }

  async getModifierGroupDescription(name: string): Promise<string | null> {
    const row = this.gridRows
      .locator('[taid$="--name-column"]')
      .getByText(name, { exact: true })
      .locator('xpath=ancestor::*[@taid[starts-with(., "datagrid--body--item-")]]');

    const descriptionCell = row.locator('[taid$="--description-column"] span');
    const description = await descriptionCell.first().textContent();
    return description?.trim() ?? null;
  }

  async selectModifierGroupByName(name: string): Promise<void> {
    const nameCell = this.gridRows
      .locator('[taid$="--name-column"]')
      .getByText(name, { exact: true });

    await expect(nameCell).toBeVisible();
    await nameCell.click();
  }

  async clickAdd(): Promise<void> {
    await this.addButton.click();
    await this.expectCreatePage();
  }

  async clickSearch(): Promise<void> {
    await this.searchButton.click();
    await this.expectListPage();

    await expect(this.gridRows.first()).toBeVisible();
  }

  async clickEdit(): Promise<void> {
    await expect(this.editButton).toBeVisible();
    await expect(this.editButton).toBeEnabled();
    await this.editButton.click();
    await this.expectEditPage();
  }

  async clickCancel(): Promise<void> {
    await this.cancelButton.click();
  }

  async clickBack(): Promise<void> {
    await this.backButton.click();
    await this.expectListPage();
  }

  async clickUndo(): Promise<void> {
    await expect(this.undoButton).toBeVisible();
    await expect(this.undoButton).toBeEnabled();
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

  async fillModifierGroupForm(
    name: string,
    description: string,
    minimumSelection: string,
    maximumSelection: string
  ): Promise<void> {
    await this.nameInput.fill(name);
    await this.descriptionInput.fill(description);
    await this.minimumSelectionInput.fill(minimumSelection);
    await this.maximumSelectionInput.fill(maximumSelection);
  }

  async saveModifierGroup(): Promise<void> {
    // await expect(this.saveMemberButton).toBeEnabled();
    await this.saveMemberButton.click();
  }

    async clickSaveButton(): Promise<void> {
    // await expect(this.saveMemberButton).toBeEnabled();
    await this.saveButton.click();
  }

  async expectValidationError(): Promise<void> {
    const errorLocator = this.page.getByText(/Name can't be blank/i);
    await expect(errorLocator).toBeVisible();
  }


  async expectSuccessMessage(): Promise<void> {
    await expect(this.successMessage).toBeVisible({ timeout: 10000 });
  }

  async expectDeleteSuccessMessage(): Promise<void> {
    await expect(this.deleteSuccessMessage).toBeVisible({ timeout: 10000 });
  }

  async expectDeleteErrorMessage(): Promise<void> {
    await expect(this.deleteErrorMessage).toBeVisible({ timeout: 10000 });
  }

  async expectConfirmUnsavedChangesMessage(): Promise<void> {
    await expect(this.confirmUnsavedChangesMessage).toBeVisible({ timeout: 10000 });
  }

  async confirmUnsavedChanges(): Promise<void> {
    await expect(this.confirmYesChangesButton).toBeEnabled();
    await this.confirmYesChangesButton.click();
  }

  async clickNoUnsavedChangesButton(): Promise<void> {
    await expect(this.confirmNoChangesButton).toBeEnabled();
    await this.confirmNoChangesButton.click();
  }

  async expectFormValues(
    name: string,
    description: string,
    minimumSelection: string,
    maximumSelection: string
  ): Promise<void> {
    await expect(this.nameInput).toHaveValue(name);
    await expect(this.descriptionInput).toHaveValue(description);
    await expect(this.minimumSelectionInput).toHaveValue(minimumSelection);
    await expect(this.maximumSelectionInput).toHaveValue(maximumSelection);
  }

  async getMemberSection(): Promise<Locator> {
    return this.page.locator('div:has-text("Members"), section:has-text("Members" )').first();
  }

  async addModifierGroupMember(productName: string): Promise<void> {
    const memberSection = await this.getMemberSection();
    await expect(memberSection).toBeVisible();

    await this.addMemberButton.click();

    const productTrigger = memberSection.locator('.ember-power-select-trigger').first();
    await expect(productTrigger).toBeVisible();
    await productTrigger.click();

    const productSearch = this.page.locator('.ember-power-select-search-input').first();
    await expect(productSearch).toBeVisible();
    await productSearch.fill(productName);

    const resultOption = this.page.locator('.ember-power-select-option', { hasText: productName }).first();
    await expect(resultOption).toBeVisible({ timeout: 10000 });
    await resultOption.click();

    const selectedItem = memberSection.locator('.ember-power-select-selected-item', { hasText: productName });
    await expect(selectedItem).toBeVisible({ timeout: 10000 });
  }

  async openMemberSection(): Promise<Locator> {
    const memberSection = await this.getMemberSection();
    await expect(memberSection).toBeVisible();
    await memberSection.scrollIntoViewIfNeeded();
    return memberSection;
  }

  async cancelMemberSection(): Promise<void> {
    await this.openMemberSection();
    const memberSection = await this.getMemberSection();
    const cancelButton = memberSection.getByRole('button', { name: 'Cancel' }).first();
    await expect(cancelButton).toBeVisible();
    await cancelButton.click();
  }

  async isMemberPresent(productName: string): Promise<boolean> {
    const memberSection = await this.getMemberSection();
    const selectedItem = memberSection.locator('.ember-power-select-selected-item', { hasText: productName });
    return (await selectedItem.count()) > 0;
  }

  async setMemberProductConfig(
    productName: string,
    minimumSelection: string,
    maximumSelection: string
  ): Promise<void> {
    await this.openMemberSection();

    const memberRow = this.page.locator('tr', { hasText: productName }).first();
    await expect(memberRow).toBeVisible();

    const minInput = memberRow.locator('input[placeholder*="Minimum"], input[name*="minimum"], input[id*="minimum"]');
    const maxInput = memberRow.locator('input[placeholder*="Maximum"], input[name*="maximum"], input[id*="maximum"]');

    await expect(minInput.first()).toBeVisible();
    await expect(maxInput.first()).toBeVisible();

    await minInput.fill(minimumSelection);
    await maxInput.fill(maximumSelection);
  }

  async getModifierGroupRowByName(name: string): Promise<Locator> {
    return this.gridRows
      .locator('[taid$="--name-column"]')
      .getByText(name, { exact: true })
      .locator('xpath=ancestor::*[@taid[starts-with(., "datagrid--body--item-")]]');
  }
}
