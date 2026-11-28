class AiPricingService {
  estimateMarketPrice({ category, weight = 1, quantity = 1, condition = 'working' }) {
    const baseUnitPrices = {
      'mobile-devices': 250,
      computers: 750,
      'consumer-electronics': 350,
      batteries: 140,
      'electrical-equipment': 380,
      'circuit-boards': 520,
      'networking-equipment': 450,
      'printers-peripherals': 320,
      'other-e-waste': 45,
    };

    const conditionMultiplierMap = {
      brandNew: 1.35,
      working: 1.0,
      minorFlaws: 0.78,
      broken: 0.45,
      scrapOnly: 0.28,
    };

    const base = baseUnitPrices[category] || 200;
    const conditionMultiplier = conditionMultiplierMap[condition] || 1.0;
    const isPerUnit = ['mobile-devices', 'computers', 'consumer-electronics', 'networking-equipment', 'printers-peripherals'].includes(category);
    const countOrKg = isPerUnit ? Math.max(1, Number(quantity) || 1) : Math.max(0.01, Number(weight) || 1);
    const estimatedValue = Math.round(countOrKg * base * conditionMultiplier);

    return {
      category,
      condition,
      unitBasis: isPerUnit ? 'UNIT' : 'KG',
      effectiveMultiplier: conditionMultiplier,
      estimatedFairValue: estimatedValue,
      confidenceInterval: {
        low: Math.round(estimatedValue * 0.88),
        high: Math.round(estimatedValue * 1.14),
      },
      marketTrend: 'High international spot demand for copper, gold, and secondary battery precursor minerals.',
    };
  }

  assessOfferFairness({ offeredAmount, estimatedValue }) {
    const offer = Number(offeredAmount);
    const estimate = Number(estimatedValue) || 1000;
    const ratio = offer / estimate;

    let label = 'FAIR_MARKET';
    let explanation = 'Offer is aligned with current market benchmark.';
    let score = Math.round(ratio * 100);

    if (ratio < 0.85) {
      label = 'BELOW_MARKET';
      explanation = `Offer is ${100 - score}% below estimated market benchmark. You may want to negotiate or await competing recycler offers.`;
    } else if (ratio > 1.15) {
      label = 'PREMIUM_OFFER';
      explanation = `Competitive offer! Recycler is offering a ${score - 100}% premium above baseline catalog value.`;
    }

    return {
      label,
      percentageOfBenchmark: score,
      explanation,
    };
  }
}

module.exports = new AiPricingService();
