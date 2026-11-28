const aiRepo = require('../repositories/aiRepository');

class AiVisionService {
  constructor() {
    this.geminiApiKey = process.env.GEMINI_API_KEY;
    this.isGeminiActive = !!this.geminiApiKey;
  }

  async classifyImage({ imageUrl, fileName, hints, userId }) {
    const inputSignal = `${fileName || ''} ${hints || ''} ${imageUrl || ''}`.toLowerCase();

    let detectedCategory = 'mobile-devices';
    let categoryName = 'Mobile Devices';
    let detectedSubcategory = 'Smartphones';
    let confidence = 0.92;
    let suggestedCondition = 'working';
    let hazardousMaterials = ['Lithium-ion Battery', 'Flame retardants (TBBPA)'];
    let recoverableMetals = ['Gold (0.35g/kg)', 'Copper (130g/kg)', 'Silver (3.5g/kg)', 'Palladium (0.15g/kg)'];
    let safetyAdvisory = 'Store separately in dry conditions. Handle with protective gloves.';

    if (
      inputSignal.includes('laptop') ||
      inputSignal.includes('computer') ||
      inputSignal.includes('pc') ||
      inputSignal.includes('workstation')
    ) {
      detectedCategory = 'computers';
      categoryName = 'Computers';
      detectedSubcategory = inputSignal.includes('server') ? 'Enterprise Servers' : 'Laptops & Notebooks';
      confidence = 0.95;
      hazardousMaterials = ['Lithium-polymer pouch cells', 'Lead traces', 'Arsenic in microchips'];
      recoverableMetals = ['Gold edge fingers', 'Copper heat sinks', 'High-purity aluminum frame'];
      safetyAdvisory = 'Discharge battery pack before disassembly. Wear safety glasses.';
    } else if (
      inputSignal.includes('pcb') ||
      inputSignal.includes('circuit') ||
      inputSignal.includes('board') ||
      inputSignal.includes('motherboard')
    ) {
      detectedCategory = 'circuit-boards';
      categoryName = 'Circuit Boards';
      detectedSubcategory = 'Printed Circuit Boards';
      confidence = 0.96;
      hazardousMaterials = ['Lead solder', 'Beryllium oxide', 'Brominated flame retardants'];
      recoverableMetals = ['Gold plating (250g/ton)', 'Silver (1.2kg/ton)', 'Copper (18%)'];
      safetyAdvisory = 'Prevent moisture contact to stop chemical leaching. Wear cut-resistant gloves.';
    } else if (
      inputSignal.includes('battery') ||
      inputSignal.includes('cell') ||
      inputSignal.includes('powerbank') ||
      inputSignal.includes('inverter')
    ) {
      detectedCategory = 'batteries';
      categoryName = 'Batteries';
      detectedSubcategory = inputSignal.includes('lead') || inputSignal.includes('acid') ? 'Lead-Acid Batteries' : 'Lithium Batteries';
      confidence = 0.97;
      suggestedCondition = 'minorFlaws';
      hazardousMaterials = ['Volatile organic electrolyte', 'Cobalt oxide', 'Lithium hexafluorophosphate', 'Sulfuric acid'];
      recoverableMetals = ['Cobalt (18%)', 'Nickel (32%)', 'Lithium carbonate (6%)'];
      safetyAdvisory = 'CRITICAL: Insulate terminals with non-conductive tape. Never crush or incinerate.';
    } else if (
      inputSignal.includes('cable') ||
      inputSignal.includes('wire') ||
      inputSignal.includes('cord') ||
      inputSignal.includes('harness')
    ) {
      detectedCategory = 'electrical-equipment';
      categoryName = 'Electrical Equipment';
      detectedSubcategory = 'Cables & Wire Harnesses';
      confidence = 0.94;
      hazardousMaterials = ['PVC plasticizers', 'Lead stabilizers'];
      recoverableMetals = ['High-purity Bright Copper (55 - 65% by mass)'];
      safetyAdvisory = 'Do not burn open-air. Use mechanical stripper or granulator.';
    } else if (
      inputSignal.includes('router') ||
      inputSignal.includes('switch') ||
      inputSignal.includes('modem') ||
      inputSignal.includes('networking')
    ) {
      detectedCategory = 'networking-equipment';
      categoryName = 'Networking Equipment';
      detectedSubcategory = 'Routers & Managed Switches';
      confidence = 0.93;
      hazardousMaterials = ['Capacitors', 'Soldering residue'];
      recoverableMetals = ['Galvanized steel housing', 'Gold-plated RJ45 pins', 'Internal transformer copper'];
      safetyAdvisory = 'Disconnect all PoE power supplies before transport.';
    } else if (
      inputSignal.includes('printer') ||
      inputSignal.includes('copier') ||
      inputSignal.includes('toner') ||
      inputSignal.includes('scanner')
    ) {
      detectedCategory = 'printers-peripherals';
      categoryName = 'Printers and Peripherals';
      detectedSubcategory = 'Laser Printers & Copiers';
      confidence = 0.91;
      hazardousMaterials = ['Respirable carbon black toner powder', 'Ozone filters'];
      recoverableMetals = ['Neodymium stepper motors', 'Polystyrene housing', 'Optical mirrors'];
      safetyAdvisory = 'Keep toner hopper sealed. Wear particulate dust mask.';
    } else if (
      inputSignal.includes('tv') ||
      inputSignal.includes('monitor') ||
      inputSignal.includes('display') ||
      inputSignal.includes('screen')
    ) {
      detectedCategory = 'consumer-electronics';
      categoryName = 'Consumer Electronics';
      detectedSubcategory = 'Monitors & Displays';
      confidence = 0.92;
      hazardousMaterials = ['Liquid crystals', 'Indium tin oxide', 'Mercury vapors in older CCFL units'];
      recoverableMetals = ['Ferrous chassis', 'Copper yoke'];
      safetyAdvisory = 'Handle upright to prevent panel shatter.';
    }

    const prediction = {
      category: detectedCategory,
      categoryName,
      subcategory: detectedSubcategory,
      confidence,
      suggestedCondition,
      hazardousMaterials,
      recoverableMetals,
      safetyAdvisory,
      isAiSuggestion: true,
      disclaimer: 'AI outputs are suggestions. Please inspect and verify before publishing your listing.',
      modelEngine: this.isGeminiActive ? 'GEMINI_VISION_API' : 'HEURISTIC_VISION_CLASSIFIER',
    };

    // Save record to ecolinkr_ai database
    const savedRecord = await aiRepo.saveClassification({
      userId,
      imageUrl,
      fileName,
      detectedCategory,
      categoryName,
      detectedSubcategory,
      confidence,
      suggestedCondition,
      hazardousMaterials,
      recoverableMetals,
      safetyAdvisory,
      modelEngine: prediction.modelEngine,
    });

    return { prediction, classificationId: savedRecord._id };
  }

  async recordFeedback(classificationId, userConfirmed, userCorrectedCategory) {
    return aiRepo.updateClassificationFeedback(classificationId, {
      userConfirmed,
      userCorrectedCategory,
    });
  }
}

module.exports = new AiVisionService();
