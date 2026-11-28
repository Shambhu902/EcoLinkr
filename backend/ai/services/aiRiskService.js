const aiRepo = require('../repositories/aiRepository');

class AiRiskService {
  async evaluateTransactionRisk({ transactionId, gpsDistanceMeters, hasPhotoEvidence, weightDiscrepancyPercent }) {
    let riskScore = 5;
    const flags = [];

    if (gpsDistanceMeters !== undefined && gpsDistanceMeters !== null) {
      if (gpsDistanceMeters > 300) {
        riskScore += 35;
        flags.push(`Handover coordinates separated by ${gpsDistanceMeters}m (>300m threshold)`);
      } else if (gpsDistanceMeters > 100) {
        riskScore += 15;
        flags.push(`GPS separation between parties is ${gpsDistanceMeters}m`);
      }
    }

    if (!hasPhotoEvidence) {
      riskScore += 20;
      flags.push('No photo proof uploaded during handover');
    }

    if (weightDiscrepancyPercent && weightDiscrepancyPercent > 20) {
      riskScore += 25;
      flags.push(`Measured weight deviates by ${weightDiscrepancyPercent}% from declared weight`);
    }

    riskScore = Math.min(100, Math.max(0, riskScore));
    const riskLevel = riskScore > 60 ? 'HIGH_RISK' : riskScore > 30 ? 'NEEDS_REVIEW' : 'LOW_RISK';

    const recommendedAction =
      riskLevel === 'LOW_RISK'
        ? 'Automatic settlement approved'
        : riskLevel === 'NEEDS_REVIEW'
        ? 'Verify evidence photos before final payout'
        : 'Flag for administrative review';

    const assessment = {
      riskScore,
      riskLevel,
      flags,
      recommendedAction,
    };

    // Save evaluation to ecolinkr_ai database
    await aiRepo.saveRiskAssessment({
      transactionId,
      riskScore,
      riskLevel,
      flags,
      recommendedAction,
      evaluatedFactors: {
        gpsDistanceMeters,
        hasPhotoEvidence,
        weightDiscrepancyPercent,
      },
    });

    return assessment;
  }

  getPlatformInsights({ timeframe = 'monthly' } = {}) {
    return {
      timeframe,
      topRecoveredMaterials: [
        { name: 'Copper (Bright Wire)', weightRecoveredKg: 450, valueInr: 171000 },
        { name: 'Gold / Precious Pins', weightRecoveredGrams: 320, valueInr: 192000 },
        { name: 'Lithium Battery Cells', weightRecoveredKg: 620, valueInr: 86800 },
        { name: 'ABS / Recyclable Plastics', weightRecoveredKg: 890, valueInr: 44500 },
      ],
      environmentalImpact: {
        co2AvoidedKg: 3450,
        landfillDivertedKg: 2850,
        waterPollutionMitigatedLiters: 142000,
      },
      marketSummary: 'Demand for Grade A server PCBs and EV battery packs remains at all-time highs across Tier-1 recycling facilities.',
    };
  }
}

module.exports = new AiRiskService();
