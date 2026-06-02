import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { ModifierGroupsPage } from '../pages/ModifierGroupsPage';

// const suffix = Date.now();
// const groupWithMember = `MGWithMember${suffix}`;
// const groupWithoutMember = `MGWithoutMember${suffix}`;
// const cancelCreateName = `cancelCreate${suffix}`;

let suffix = 1;
const groupWithMember = `MGWithMember${suffix++}`;
const groupWithoutMember = `MGWithoutMember${suffix++}`;
const cancelCreateName = `cancelCreate${suffix}`;
const productCode = '00011 TSTCS - w/ Price w/o ML w/ Mod';

test.describe.serial('Modifier Groups Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('https://app-ent-test.rs.blss.com.au/rms/#/bos');

    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login('acc', 'raa', 'sfsuper', 'BL$$-Te4m');

    await page.getByRole('link', { name: 'Settings' }).click();
    await page.getByRole('link', { name: 'Modifier Groups' }).click();
  });

  test('Scenario 1: Selecting Search button with empty details shows all modifier groups', async ({ page }) => {
    const modifierGroupsPage = new ModifierGroupsPage(page);
    await modifierGroupsPage.verifyModifierGroupsPageLoaded();

    await modifierGroupsPage.clickSearch();
  });

  test('Scenario 2: Partial search returns TSTCS Modifier Groups', async ({ page }) => {
    const modifierGroupsPage = new ModifierGroupsPage(page);
    await modifierGroupsPage.verifyModifierGroupsPageLoaded();

    await modifierGroupsPage.searchByName('modifier');
    const names = await modifierGroupsPage.getModifierGroupNames();

    expect(names).toContain('TSTCS Modifier Groups');
  });

  test('Scenario 3: Exact search returns TSTCS Modifier Groups', async ({ page }) => {
    const modifierGroupsPage = new ModifierGroupsPage(page);
    await modifierGroupsPage.verifyModifierGroupsPageLoaded();

    await modifierGroupsPage.searchByName('TSTCS Modifier Groups');
    const names = await modifierGroupsPage.getModifierGroupNames();

    expect(names).toContain('TSTCS Modifier Groups');
  });

  test('Scenario 4: Save button without entering values stays on Create page and shows validation', async ({ page }) => {
    const modifierGroupsPage = new ModifierGroupsPage(page);
    await modifierGroupsPage.verifyModifierGroupsPageLoaded();

    await modifierGroupsPage.clickAdd();
    await modifierGroupsPage.clickSaveButton();
    await modifierGroupsPage.expectCreatePage();
    await modifierGroupsPage.expectValidationError();
  });

  test('Scenario 5: Cancel button without entering values returns to list page', async ({ page }) => {
    const modifierGroupsPage = new ModifierGroupsPage(page);
    await modifierGroupsPage.verifyModifierGroupsPageLoaded();

    await modifierGroupsPage.clickAdd();
    await modifierGroupsPage.clickCancel();
    await modifierGroupsPage.expectListPage();
  });

  test('Scenario 6: Cancel button after filling required fields does not persist the modifier group', async ({ page }) => {
    const modifierGroupsPage = new ModifierGroupsPage(page);
    await modifierGroupsPage.verifyModifierGroupsPageLoaded();

    await modifierGroupsPage.clickAdd();
    await modifierGroupsPage.fillModifierGroupForm(cancelCreateName, 'Cancel test description', '', '');
    await modifierGroupsPage.clickCancel();
    await modifierGroupsPage.expectConfirmUnsavedChangesMessage();

    //click no to stay on edit page
    await modifierGroupsPage.clickNoUnsavedChangesButton();
    await modifierGroupsPage.expectCreatePage();
    await modifierGroupsPage.clickCancel();

    //click yes to confirm unsaved changes and return to list page
    await modifierGroupsPage.expectConfirmUnsavedChangesMessage();
    await modifierGroupsPage.confirmUnsavedChanges();
    await modifierGroupsPage.expectListPage();
  });

  test('Scenario 7: Create Modifier Group with Member', async ({ page }) => {
    const modifierGroupsPage = new ModifierGroupsPage(page);
    await modifierGroupsPage.verifyModifierGroupsPageLoaded();

    await modifierGroupsPage.clickAdd();
    await modifierGroupsPage.fillModifierGroupForm(groupWithMember, 'Group with member', '', '');
    await modifierGroupsPage.clickSaveButton();
    await modifierGroupsPage.expectSuccessMessage();
    await modifierGroupsPage.expectEditPage();

    await modifierGroupsPage.addModifierGroupMember(productCode);
    await modifierGroupsPage.saveModifierGroup();
    await modifierGroupsPage.expectSuccessMessage();
    await modifierGroupsPage.expectEditPage();

    expect(await modifierGroupsPage.isMemberPresent(productCode)).toBeTruthy();
    await modifierGroupsPage.clickBack();

    await modifierGroupsPage.searchByName(groupWithMember);
    const names = await modifierGroupsPage.getModifierGroupNames();
    expect(names).toContain(groupWithMember);
  });

  test('Scenario 8: Create Modifier Group without member', async ({ page }) => {
    const modifierGroupsPage = new ModifierGroupsPage(page);
    await modifierGroupsPage.verifyModifierGroupsPageLoaded();

    await modifierGroupsPage.clickAdd();
    await modifierGroupsPage.fillModifierGroupForm(groupWithoutMember, 'Group without member', '', '');
    await modifierGroupsPage.clickSaveButton();
    await modifierGroupsPage.expectSuccessMessage();
    await modifierGroupsPage.expectEditPage();
    await modifierGroupsPage.clickBack();

    await modifierGroupsPage.searchByName(groupWithoutMember);
    const names = await modifierGroupsPage.getModifierGroupNames();
    expect(names).toContain(groupWithoutMember);
  });

  test('Scenario 9: Clicking Undo on Edit page does not save changes', async ({ page }) => {
    const modifierGroupsPage = new ModifierGroupsPage(page);
    await modifierGroupsPage.verifyModifierGroupsPageLoaded();

    await modifierGroupsPage.searchByName(groupWithMember);
    await modifierGroupsPage.selectModifierGroupByName(groupWithMember);
    await modifierGroupsPage.clickEdit();

    await modifierGroupsPage.fillModifierGroupForm(groupWithMember, 'Changed description', '', '');
    await modifierGroupsPage.clickUndo();
    await modifierGroupsPage.expectEditPage();
    await modifierGroupsPage.expectFormValues(groupWithMember, 'Group with member', '', '');
  });

  test('Scenario 10: Cancel on Modifier Group Member section does not save member changes', async ({ page }) => {
    const modifierGroupsPage = new ModifierGroupsPage(page);
    await modifierGroupsPage.verifyModifierGroupsPageLoaded();

    await modifierGroupsPage.searchByName(groupWithoutMember);
    await modifierGroupsPage.selectModifierGroupByName(groupWithoutMember);
    await modifierGroupsPage.clickEdit();

    await modifierGroupsPage.addModifierGroupMember(productCode);
    await modifierGroupsPage.cancelMemberSection();
    // await modifierGroupsPage.clickCancel();

    //click no to stay on edit page
    await modifierGroupsPage.expectConfirmUnsavedChangesMessage();
    await modifierGroupsPage.clickNoUnsavedChangesButton();
    await modifierGroupsPage.expectCreatePage();
    await modifierGroupsPage.cancelMemberSection();

    //click yes to confirm unsaved changes and return to list page
    await modifierGroupsPage.expectConfirmUnsavedChangesMessage();
    await modifierGroupsPage.confirmUnsavedChanges();
    await modifierGroupsPage.expectEditPage();

    expect(await modifierGroupsPage.isMemberPresent(productCode)).toBeFalsy();
  });

  test('Scenario 11: Update Modifier Group details', async ({ page }) => {
    const modifierGroupsPage = new ModifierGroupsPage(page);
    await modifierGroupsPage.verifyModifierGroupsPageLoaded();

    await modifierGroupsPage.searchByName(groupWithoutMember);
    await modifierGroupsPage.selectModifierGroupByName(groupWithoutMember);
    await modifierGroupsPage.clickEdit();

    await modifierGroupsPage.fillModifierGroupForm(groupWithoutMember, 'Updated description', '', '');
    await modifierGroupsPage.clickSaveButton();
    await modifierGroupsPage.expectSuccessMessage();
    await modifierGroupsPage.expectEditPage();
    await modifierGroupsPage.clickBack();

    await modifierGroupsPage.searchByName(groupWithoutMember);
    const description = await modifierGroupsPage.getModifierGroupDescription(groupWithoutMember);
    expect(description).toContain('Updated');
  });

  test('Scenario 12: Verify user can add product on Modifier Group Member section', async ({ page }) => {
    const modifierGroupsPage = new ModifierGroupsPage(page);
    await modifierGroupsPage.verifyModifierGroupsPageLoaded();

    await modifierGroupsPage.searchByName(groupWithoutMember);
    await modifierGroupsPage.selectModifierGroupByName(groupWithoutMember);
    await modifierGroupsPage.clickEdit();

    await modifierGroupsPage.addModifierGroupMember(productCode);
    await modifierGroupsPage.clickSaveButton();
    await modifierGroupsPage.expectSuccessMessage();
    expect(await modifierGroupsPage.isMemberPresent(productCode)).toBeTruthy();
    await modifierGroupsPage.clickCancel();
  });

  test('Scenario 13: Delete a Modifier', async ({ page }) => {
    const modifierGroupsPage = new ModifierGroupsPage(page);
    await modifierGroupsPage.verifyModifierGroupsPageLoaded();

    await modifierGroupsPage.searchByName(groupWithoutMember);
    await modifierGroupsPage.selectModifierGroupByName(groupWithoutMember);
    await modifierGroupsPage.clickDelete();
    await modifierGroupsPage.confirmDelete();
    await modifierGroupsPage.expectDeleteSuccessMessage();

    await modifierGroupsPage.searchByName(groupWithoutMember);
    const names = await modifierGroupsPage.getModifierGroupNames();
    expect(names).not.toContain(groupWithoutMember);
  });

  test('Scenario 14: Verify modifier cannot be deleted when associated with a product', async ({ page }) => {
    const modifierGroupsPage = new ModifierGroupsPage(page);
    await modifierGroupsPage.verifyModifierGroupsPageLoaded();

    await modifierGroupsPage.searchByName(groupWithMember);
    await modifierGroupsPage.selectModifierGroupByName(groupWithMember);
    await modifierGroupsPage.clickDelete();
    await modifierGroupsPage.confirmDelete();
    await modifierGroupsPage.expectDeleteErrorMessage();
  });
});
