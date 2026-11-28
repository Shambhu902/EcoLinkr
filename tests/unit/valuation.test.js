const { describe, it } = require('node:test');
const assert = require('node:assert');
const { calculateValuation } = require('../../backend/catalog/utils/valuationCalculator');

describe('Unit Tests: Valuation Engine & Pricing Algorithms', () => {
  const sampleWeightMaterial = {
    _id: 'mat-001',
    materialCode: 'PCB-SRV-01',
    name: 'High-Grade Server Circuit Boards',
    categoryId: 'circuit-boards',
    categoryName: 'Circuit Boards & PCBs',
    subcategoryName: 'High-Grade Server PCBs',
    unit: 'KG',
    basePricePerUnit: 480,
    conditionMultipliers: {
      brandNew: 1.25,
      working: 1.0,
      minorFlaws: 0.75,
      broken: 0.45,
      scrapOnly: 0.25,
    },
    hazardClassification: 'NON_HAZARDOUS',
    hazardousSubstances: ['Lead solder'],
    safetyInstructions: ['Wear ESD gloves'],
    recyclingMethod: 'Precious metal chemical leaching and shredding',
  };

  const sampleUnitMaterial = {
    _id: 'mat-002',
    materialCode: 'DEV-SRV-01',
    name: 'Rackmount Enterprise Server 2U',
    categoryId: 'computing-it',
    categoryName: 'Computing & IT Equipment',
    subcategoryName: 'Enterprise Servers',
    unit: 'UNIT',
    basePricePerUnit: 6500,
    conditionMultipliers: {
      brandNew: 1.25,
      working: 1.0,
      minorFlaws: 0.75,
      broken: 0.45,
      scrapOnly: 0.25,
    },
    hazardClassification: 'NON_HAZARDOUS',
  };

  it('calculates standard working condition valuation accurately on weight basis', () => {
    const result = calculateValuation({
      material: sampleWeightMaterial,
      weight: 10,
      condition: 'working',
    });

    assert.strictEqual(result.materialId, 'mat-001');
    assert.strictEqual(result.unit, 'KG');
    assert.strictEqual(result.appliedBasePrice, 480);
    assert.strictEqual(result.conditionMultiplier, 1.0);
    assert.strictEqual(result.locationMultiplier, 1.0);
    assert.strictEqual(result.applicablePricePerUnit, 480);
    assert.strictEqual(result.unitsEvaluated, 10);
    assert.strictEqual(result.estimatedValue, 4800); // 10 * 480
    assert.strictEqual(result.customRecyclerPricingApplied, false);
  });

  it('calculates brand new condition with 1.25 multiplier', () => {
    const result = calculateValuation({
      material: sampleWeightMaterial,
      weight: 5,
      condition: 'brandNew',
    });

    assert.strictEqual(result.conditionMultiplier, 1.25);
    assert.strictEqual(result.applicablePricePerUnit, 600); // 480 * 1.25 = 600
    assert.strictEqual(result.estimatedValue, 3000); // 5 * 600 = 3000
  });

  it('calculates scrap condition with 0.25 multiplier', () => {
    const result = calculateValuation({
      material: sampleWeightMaterial,
      weight: 20,
      condition: 'scrapOnly',
    });

    assert.strictEqual(result.conditionMultiplier, 0.25);
    assert.strictEqual(result.applicablePricePerUnit, 120); // 480 * 0.25 = 120
    assert.strictEqual(result.estimatedValue, 2400); // 20 * 120 = 2400
  });

  it('calculates unit-basis materials using quantity instead of weight', () => {
    const result = calculateValuation({
      material: sampleUnitMaterial,
      quantity: 3,
      condition: 'working',
    });

    assert.strictEqual(result.unit, 'UNIT');
    assert.strictEqual(result.unitsEvaluated, 3);
    assert.strictEqual(result.estimatedValue, 19500); // 3 * 6500
  });

  it('applies custom recycler price override when rule exists', () => {
    const result = calculateValuation({
      material: sampleWeightMaterial,
      weight: 10,
      condition: 'working',
      recyclerRule: {
        customPricePerUnit: 520,
      },
    });

    assert.strictEqual(result.customRecyclerPricingApplied, true);
    assert.strictEqual(result.appliedBasePrice, 520);
    assert.strictEqual(result.applicablePricePerUnit, 520);
    assert.strictEqual(result.estimatedValue, 5200);
  });

  it('applies location multiplier when locationRule exists', () => {
    const result = calculateValuation({
      material: sampleWeightMaterial,
      weight: 10,
      condition: 'working',
      locationRule: {
        locationMultiplier: 1.15,
      },
    });

    assert.strictEqual(result.locationMultiplier, 1.15);
    // 480 * 1.0 * 1.15 = 552
    assert.strictEqual(result.applicablePricePerUnit, 552);
    assert.strictEqual(result.estimatedValue, 5520);
  });

  it('combines condition multiplier, recycler override, and location multiplier correctly', () => {
    const result = calculateValuation({
      material: sampleWeightMaterial,
      weight: 8,
      condition: 'minorFlaws', // 0.75
      recyclerRule: { customPricePerUnit: 500 },
      locationRule: { locationMultiplier: 1.1 },
    });

    // base 500 * 0.75 * 1.1 = 412.5
    assert.strictEqual(result.applicablePricePerUnit, 412.5);
    // 8 * 412.5 = 3300
    assert.strictEqual(result.estimatedValue, 3300);
  });

  it('provides low and high estimated range accurately', () => {
    const result = calculateValuation({
      material: sampleWeightMaterial,
      weight: 10,
      condition: 'working',
    });

    // low: scrap (0.25) -> 480 * 0.25 * 10 = 1200
    // high: brandNew (1.25) -> 480 * 1.25 * 10 = 6000
    assert.strictEqual(result.estimatedRange.low, 1200);
    assert.strictEqual(result.estimatedRange.high, 6000);
  });

  it('gracefully handles boundary conditions and zero/negative values', () => {
    const result = calculateValuation({
      material: sampleWeightMaterial,
      weight: 0,
      condition: 'unknown_condition',
    });

    // Defaults to 1.0 condition multiplier and max(0.01, 0) -> 1 fallback in logic
    assert.strictEqual(result.conditionMultiplier, 1.0);
    assert.ok(result.estimatedValue > 0);
  });
});
