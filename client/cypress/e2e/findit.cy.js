
describe('FindIt complete user journey', () => {
  const uniqueId = Date.now();

  const testName = `Cypress Student ${uniqueId}`;
  const testEmail = `cypress${uniqueId}@example.com`;
  const testPassword = 'FindItTest123!';

  const originalTitle = `Cypress Test Backpack ${uniqueId}`;
  const updatedTitle = `Updated Cypress Backpack ${uniqueId}`;

  it('registers, logs in, creates, views, edits and deletes a listing', () => {

    // =========================================
    // 1. REGISTER A NEW TEST ACCOUNT
    // =========================================

    cy.visit('/register');

    cy.get('input[name="name"]')
      .should('be.visible')
      .type(testName);

    cy.get('input[name="email"]')
      .should('be.visible')
      .type(testEmail);

    cy.get('input[name="password"]')
      .should('be.visible')
      .type(testPassword);

    cy.contains('button', /create account|sign up|register/i)
      .should('be.visible')
      .click();

    cy.location('pathname', { timeout: 15000 })
      .should('eq', '/');

    // =========================================
    // 2. SIGN OUT
    // =========================================

    cy.contains(/sign out|logout/i)
      .should('be.visible')
      .click();

    cy.location('pathname', { timeout: 10000 })
      .should('eq', '/login');

    // =========================================
    // 3. LOG IN
    // =========================================

    // Login.jsx uses type selectors, not name attributes.

    cy.get('input[type="email"]')
      .should('be.visible')
      .type(testEmail);

    cy.get('input[type="password"]')
      .should('be.visible')
      .type(testPassword);

    cy.contains('button', 'Sign in')
      .should('be.visible')
      .click();

    cy.location('pathname', { timeout: 15000 })
      .should('eq', '/');

    // =========================================
    // 4. OPEN THE LISTING FORM
    // =========================================

    cy.visit('/items/new');

    cy.contains('h1', 'Report an item')
      .should('be.visible');

    // =========================================
    // 5. COMPLETE THE LISTING FORM
    // =========================================

    cy.get('input[name="title"]')
      .should('be.visible')
      .type(originalTitle);

    cy.get('textarea[name="description"]')
      .should('be.visible')
      .type(
        'A navy blue backpack reported during Cypress end-to-end testing.'
      );

    cy.get('select[name="category"]')
      .select('Bags');

    cy.get('select[name="type"]')
      .select('lost');

    cy.get('input[name="location"]')
      .type('College Library - Second Floor');

    // Verify that the date field is populated.
    cy.get('input[name="date"]')
      .should('be.visible')
      .and('not.have.value', '');

    cy.get('input[name="contactEmail"]')
      .type(testEmail);

    // =========================================
    // 6. PUBLISH THE LISTING
    // =========================================

    cy.contains('button', 'Publish listing')
      .should('be.enabled')
      .click();

    cy.location('pathname', { timeout: 15000 })
      .should('eq', '/items');

    cy.contains(originalTitle, { timeout: 15000 })
      .should('be.visible');

    // =========================================
    // 7. OPEN LISTING DETAILS
    // =========================================

    cy.contains('article', originalTitle)
      .contains('View details')
      .click();

    cy.contains('h1', originalTitle)
      .should('be.visible');

    cy.contains('College Library - Second Floor')
      .should('be.visible');

    cy.contains(testEmail)
      .should('be.visible');

    // Verify that the owner can edit and delete.
    cy.contains('a', 'Edit listing')
      .should('be.visible');

    cy.contains('button', 'Delete')
      .should('be.visible');

    // =========================================
    // 8. EDIT THE LISTING
    // =========================================

    cy.contains('a', 'Edit listing')
      .click();

    cy.contains('h1', 'Edit your listing')
      .should('be.visible');

    cy.get('input[name="title"]')
      .should('be.visible')
      .clear()
      .type(updatedTitle);

    cy.contains('button', 'Save changes')
      .should('be.enabled')
      .click();

    cy.location('pathname', { timeout: 15000 })
      .should('eq', '/items');

    cy.contains(updatedTitle, { timeout: 15000 })
      .should('be.visible');

    // =========================================
    // 9. VERIFY THE UPDATED LISTING
    // =========================================

    cy.contains('article', updatedTitle)
      .contains('View details')
      .click();

    cy.contains('h1', updatedTitle)
      .should('be.visible');

    cy.contains('College Library - Second Floor')
      .should('be.visible');

    // =========================================
    // 10. DELETE THE LISTING
    // =========================================

    cy.on('window:confirm', message => {
      expect(message).to.equal(
        'Delete this listing? This cannot be undone.'
      );

      return true;
    });

    cy.contains('button', 'Delete')
      .should('be.visible')
      .click();

    // =========================================
    // 11. VERIFY SUCCESSFUL DELETION
    // =========================================

    cy.location('pathname', { timeout: 15000 })
      .should('eq', '/items');

    cy.contains(updatedTitle)
      .should('not.exist');
  });
});


describe('FindIt complete user journey', () => {
  const uniqueId = Date.now();

  const testName = `Cypress Student ${uniqueId}`;
  const testEmail = `cypress${uniqueId}@example.com`;
  const testPassword = 'FindItTest123!';

  const originalTitle = `Cypress Test Backpack ${uniqueId}`;
  const updatedTitle = `Updated Cypress Backpack ${uniqueId}`;

  it('registers, logs in, creates, views, edits and deletes a listing', () => {

    // =========================================
    // 1. REGISTER A NEW TEST ACCOUNT
    // =========================================

    cy.visit('/register');

    cy.get('input[name="name"]')
      .should('be.visible')
      .type(testName);

    cy.get('input[name="email"]')
      .should('be.visible')
      .type(testEmail);

    cy.get('input[name="password"]')
      .should('be.visible')
      .type(testPassword);

    cy.contains('button', /create account|sign up|register/i)
      .should('be.visible')
      .click();

    cy.location('pathname', { timeout: 15000 })
      .should('eq', '/');

    // =========================================
    // 2. SIGN OUT
    // =========================================

    cy.contains(/sign out|logout/i)
      .should('be.visible')
      .click();

    cy.location('pathname', { timeout: 10000 })
      .should('eq', '/login');

    // =========================================
    // 3. LOG IN
    // =========================================

    // Login.jsx uses type selectors, not name attributes.

    cy.get('input[type="email"]')
      .should('be.visible')
      .type(testEmail);

    cy.get('input[type="password"]')
      .should('be.visible')
      .type(testPassword);

    cy.contains('button', 'Sign in')
      .should('be.visible')
      .click();

    cy.location('pathname', { timeout: 15000 })
      .should('eq', '/');

    // =========================================
    // 4. OPEN THE LISTING FORM
    // =========================================

    cy.visit('/items/new');

    cy.contains('h1', 'Report an item')
      .should('be.visible');

    // =========================================
    // 5. COMPLETE THE LISTING FORM
    // =========================================

    cy.get('input[name="title"]')
      .should('be.visible')
      .type(originalTitle);

    cy.get('textarea[name="description"]')
      .should('be.visible')
      .type(
        'A navy blue backpack reported during Cypress end-to-end testing.'
      );

    cy.get('select[name="category"]')
      .select('Bags');

    cy.get('select[name="type"]')
      .select('lost');

    cy.get('input[name="location"]')
      .type('College Library - Second Floor');

    // Verify that the date field is populated.
    cy.get('input[name="date"]')
      .should('be.visible')
      .and('not.have.value', '');

    cy.get('input[name="contactEmail"]')
      .type(testEmail);

    // =========================================
    // 6. PUBLISH THE LISTING
    // =========================================

    cy.contains('button', 'Publish listing')
      .should('be.enabled')
      .click();

    cy.location('pathname', { timeout: 15000 })
      .should('eq', '/items');

    cy.contains(originalTitle, { timeout: 15000 })
      .should('be.visible');

    // =========================================
    // 7. OPEN LISTING DETAILS
    // =========================================

    cy.contains('article', originalTitle)
      .contains('View details')
      .click();

    cy.contains('h1', originalTitle)
      .should('be.visible');

    cy.contains('College Library - Second Floor')
      .should('be.visible');

    cy.contains(testEmail)
      .should('be.visible');

    // Verify that the owner can edit and delete.
    cy.contains('a', 'Edit listing')
      .should('be.visible');

    cy.contains('button', 'Delete')
      .should('be.visible');

    // =========================================
    // 8. EDIT THE LISTING
    // =========================================

    cy.contains('a', 'Edit listing')
      .click();

    cy.contains('h1', 'Edit your listing')
      .should('be.visible');

    cy.get('input[name="title"]')
      .should('be.visible')
      .clear()
      .type(updatedTitle);

    cy.contains('button', 'Save changes')
      .should('be.enabled')
      .click();

    cy.location('pathname', { timeout: 15000 })
      .should('eq', '/items');

    cy.contains(updatedTitle, { timeout: 15000 })
      .should('be.visible');

    // =========================================
    // 9. VERIFY THE UPDATED LISTING
    // =========================================

    cy.contains('article', updatedTitle)
      .contains('View details')
      .click();

    cy.contains('h1', updatedTitle)
      .should('be.visible');

    cy.contains('College Library - Second Floor')
      .should('be.visible');

    // =========================================
    // 10. DELETE THE LISTING
    // =========================================

    cy.on('window:confirm', message => {
      expect(message).to.equal(
        'Delete this listing? This cannot be undone.'
      );

      return true;
    });

    cy.contains('button', 'Delete')
      .should('be.visible')
      .click();

    // =========================================
    // 11. VERIFY SUCCESSFUL DELETION
    // =========================================

    cy.location('pathname', { timeout: 15000 })
      .should('eq', '/items');

    cy.contains(updatedTitle)
      .should('not.exist');
  });
});
