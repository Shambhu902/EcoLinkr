const { describe, it } = require('node:test');
const assert = require('node:assert');
const {
  validateListingInput,
  validateOfferInput,
} = require('../../backend/marketplace/validators/marketplaceValidators');
const {
  validateMaterialInput,
  validateCategoryInput,
  validateValuationInput,
} = require('../../backend/catalog/validators/catalogValidators');

describe('Unit Tests: Marketplace & Catalog Input Validators', () => {
  describe('Listing Input Validation', () => {
    it('passes for valid listing input', () => {
      const validListing = {
        title: 'Bulk Printed Circuit Boards',
        categoryId: 'circuit-boards',
        weight: 15.5,
      };
      const result = validateListingInput(validListing);
      assert.strictEqual(result.isValid, true);
      assert.strictEqual(result.errors.length, 0);
    });

    it('fails when listing title is missing or empty', () => {
      const invalidListing = {
        title: '   ',
        categoryId: 'circuit-boards',
      };
      const result = validateListingInput(invalidListing);
      assert.strictEqual(result.isValid, false);
      assert.ok(result.errors.some((e) => e.includes('title is required')));
    });

    it('fails when categoryId is missing', () => {
      const invalidListing = {
        title: 'Motherboards Batch',
      };
      const result = validateListingInput(invalidListing);
      assert.strictEqual(result.isValid, false);
      assert.ok(result.errors.some((e) => e.includes('Category selection is required')));
    });
  });

  describe('Offer Input Validation', () => {
    it('passes for valid offer input', () => {
      const validOffer = {
        listingId: 'list-123',
        recyclerId: 'rec-456',
        offeredPricePerUnit: 450,
        totalOfferedAmount: 4500,
      };
      const result = validateOfferInput(validOffer);
      assert.strictEqual(result.isValid, true);
      assert.strictEqual(result.errors.length, 0);
    });

    it('fails when listingId or recyclerId is missing', () => {
      const invalidOffer = {
        offeredPricePerUnit: 100,
        totalOfferedAmount: 1000,
      };
      const result = validateOfferInput(invalidOffer);
      assert.strictEqual(result.isValid, false);
      assert.ok(result.errors.some((e) => e.includes('listingId is required')));
      assert.ok(result.errors.some((e) => e.includes('recyclerId is required')));
    });

    it('fails when offered prices are non-positive', () => {
      const invalidOffer = {
        listingId: 'list-123',
        recyclerId: 'rec-456',
        offeredPricePerUnit: 0,
        totalOfferedAmount: -50,
      };
      const result = validateOfferInput(invalidOffer);
      assert.strictEqual(result.isValid, false);
      assert.ok(result.errors.length >= 2);
    });
  });

  describe('Catalog & Valuation Input Validation', () => {
    it('validates material inputs correctly', () => {
      const validMaterial = {
        name: 'Lithium Cobalt Oxide Cells',
        categoryId: 'batteries',
        basePricePerUnit: 220,
      };
      const result = validateMaterialInput(validMaterial);
      assert.strictEqual(result.isValid, true);

      const invalidMaterial = {
        name: '',
        basePricePerUnit: -10,
      };
      const failed = validateMaterialInput(invalidMaterial);
      assert.strictEqual(failed.isValid, false);
      assert.ok(failed.errors.length >= 2);
    });

    it('validates category input correctly', () => {
      const validCat = { id: 'industrial-electronics', name: 'Industrial Electronics' };
      assert.strictEqual(validateCategoryInput(validCat).isValid, true);

      const invalidCat = { id: '', name: '' };
      assert.strictEqual(validateCategoryInput(invalidCat).isValid, false);
    });

    it('validates valuation input requiring materialId or materialCode', () => {
      assert.strictEqual(validateValuationInput({ materialId: 'm1' }).isValid, true);
      assert.strictEqual(validateValuationInput({ materialCode: 'PCB-01' }).isValid, true);
      assert.strictEqual(validateValuationInput({}).isValid, false);
    });
  });
});
