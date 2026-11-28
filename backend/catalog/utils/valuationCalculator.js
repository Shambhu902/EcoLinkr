function calculateValuation({ material, weight = 1, quantity = 1, condition = 'working', city, state, recyclerRule, locationRule }) {
  let basePrice = material.basePricePerUnit;
  let customRecyclerPricingApplied = false;

  // 1. Recycler-specific price override
  if (recyclerRule && recyclerRule.customPricePerUnit) {
    basePrice = recyclerRule.customPricePerUnit;
    customRecyclerPricingApplied = true;
  }

  // 2. Location multiplier
  let locationMultiplier = 1.0;
  if (locationRule && locationRule.locationMultiplier) {
    locationMultiplier = locationRule.locationMultiplier;
  }

  // 3. Condition multiplier
  const conditionMultipliers = material.conditionMultipliers || {
    brandNew: 1.25,
    working: 1.0,
    minorFlaws: 0.75,
    broken: 0.45,
    scrapOnly: 0.25,
  };
  const conditionMultiplier = conditionMultipliers[condition] || 1.0;

  // 4. Rate per unit calculation
  const applicablePricePerUnit = Math.round(basePrice * conditionMultiplier * locationMultiplier * 100) / 100;

  // 5. Units evaluated based on measurement unit (KG vs UNIT)
  const isUnitBasis = material.unit === 'UNIT';
  const unitsEvaluated = isUnitBasis ? Math.max(1, Number(quantity) || 1) : Math.max(0.01, Number(weight) || 1);
  const estimatedValue = Math.round(unitsEvaluated * applicablePricePerUnit * 100) / 100;

  // 6. Range calculations
  const scrapMultiplier = conditionMultipliers.scrapOnly || 0.25;
  const brandNewMultiplier = conditionMultipliers.brandNew || 1.25;

  const lowPricePerUnit = Math.round(basePrice * scrapMultiplier * locationMultiplier * 100) / 100;
  const highPricePerUnit = Math.round(basePrice * brandNewMultiplier * locationMultiplier * 100) / 100;

  return {
    materialId: material._id,
    materialCode: material.materialCode,
    materialName: material.name,
    category: material.categoryName,
    categoryId: material.categoryId,
    subcategory: material.subcategoryName,
    unit: material.unit,
    basePricePerUnit: material.basePricePerUnit,
    appliedBasePrice: basePrice,
    customRecyclerPricingApplied,
    condition,
    conditionMultiplier,
    locationMultiplier,
    applicablePricePerUnit,
    unitsEvaluated,
    estimatedValue,
    estimatedRange: {
      low: Math.round(unitsEvaluated * lowPricePerUnit * 100) / 100,
      high: Math.round(unitsEvaluated * highPricePerUnit * 100) / 100,
    },
    formula: `${unitsEvaluated} ${material.unit} × ₹${basePrice} (Base) × ${conditionMultiplier} (${condition}) × ${locationMultiplier} (Location) = ₹${estimatedValue}`,
    hazardClassification: material.hazardClassification,
    hazardousSubstances: material.hazardousSubstances || [],
    safetyInstructions: material.safetyInstructions || [],
    recyclingMethod: material.recyclingMethod,
  };
}

module.exports = { calculateValuation };
