const Material = require('./models/Material');
const Category = require('./models/Category');
const PriceHistory = require('./models/PriceHistory');

const seedCategories = [
  {
    id: 'mobile-devices',
    name: 'Mobile Devices',
    description: 'Smartphones, feature phones, cellular tablets, and wireless hand terminals.',
    icon: 'Smartphone',
    displayOrder: 1,
    subcategories: [
      { id: 'smartphones', name: 'Smartphones', defaultHazardClassification: 'MODERATE' },
      { id: 'feature-phones', name: 'Feature Phones', defaultHazardClassification: 'LOW' },
      { id: 'tablets', name: 'Tablets & E-Readers', defaultHazardClassification: 'MODERATE' },
    ],
  },
  {
    id: 'computers',
    name: 'Computers',
    description: 'Laptops, desktop motherboards, servers, and computer processing units.',
    icon: 'Laptop',
    displayOrder: 2,
    subcategories: [
      { id: 'laptops', name: 'Laptops & Notebooks', defaultHazardClassification: 'MODERATE' },
      { id: 'desktops', name: 'Desktop Towers & Workstations', defaultHazardClassification: 'MODERATE' },
      { id: 'servers', name: 'Enterprise Servers & Racks', defaultHazardClassification: 'HIGH' },
    ],
  },
  {
    id: 'consumer-electronics',
    name: 'Consumer Electronics',
    description: 'Flat panel displays, audio systems, smart home appliances, and cameras.',
    icon: 'Cpu',
    displayOrder: 3,
    subcategories: [
      { id: 'monitors', name: 'Monitors & Displays', defaultHazardClassification: 'MODERATE' },
      { id: 'audio-visual', name: 'Audio & Hi-Fi Equipment', defaultHazardClassification: 'LOW' },
      { id: 'smart-home', name: 'Smart Home & IoT Devices', defaultHazardClassification: 'LOW' },
    ],
  },
  {
    id: 'batteries',
    name: 'Batteries',
    description: 'Lithium-ion packs, lead-acid storage, and rechargeable secondary cells.',
    icon: 'Battery',
    displayOrder: 4,
    subcategories: [
      { id: 'lithium-batteries', name: 'Lithium Batteries', defaultHazardClassification: 'CRITICAL' },
      { id: 'lead-acid-batteries', name: 'Lead-Acid Batteries', defaultHazardClassification: 'CRITICAL' },
      { id: 'ni-mh-cells', name: 'Nickel Metal Hydride Cells', defaultHazardClassification: 'MODERATE' },
    ],
  },
  {
    id: 'electrical-equipment',
    name: 'Electrical Equipment',
    description: 'Copper cables, wiring harnesses, power distribution units, and transformers.',
    icon: 'Zap',
    displayOrder: 5,
    subcategories: [
      { id: 'copper-cables', name: 'Cables & Wire Harnesses', defaultHazardClassification: 'LOW' },
      { id: 'transformers', name: 'Transformers & Motors', defaultHazardClassification: 'MODERATE' },
      { id: 'switchgear', name: 'Switchgear & Breakers', defaultHazardClassification: 'LOW' },
    ],
  },
  {
    id: 'circuit-boards',
    name: 'Circuit Boards',
    description: 'High-grade gold finger motherboards, populated PCBs, RAM sticks, and telecom boards.',
    icon: 'Cpu',
    displayOrder: 6,
    subcategories: [
      { id: 'motherboards', name: 'High-Grade Motherboards', defaultHazardClassification: 'HIGH' },
      { id: 'telecom-boards', name: 'Telecom & Server PCBs', defaultHazardClassification: 'HIGH' },
      { id: 'low-grade-pcbs', name: 'Power Supply & Appliance PCBs', defaultHazardClassification: 'MODERATE' },
    ],
  },
  {
    id: 'networking-equipment',
    name: 'Networking Equipment',
    description: 'Enterprise routers, switches, fiber optoelectronics, modems, and antennas.',
    icon: 'Wifi',
    displayOrder: 7,
    subcategories: [
      { id: 'routers-switches', name: 'Routers & Managed Switches', defaultHazardClassification: 'LOW' },
      { id: 'telecom-base', name: 'Cellular Base Transceivers', defaultHazardClassification: 'MODERATE' },
    ],
  },
  {
    id: 'printers-peripherals',
    name: 'Printers and Peripherals',
    description: 'Laser printers, inkjet units, scanners, POS terminals, and input devices.',
    icon: 'Printer',
    displayOrder: 8,
    subcategories: [
      { id: 'laser-printers', name: 'Laser Printers & Copiers', defaultHazardClassification: 'MODERATE' },
      { id: 'input-peripherals', name: 'Keyboards, Mice & Terminals', defaultHazardClassification: 'LOW' },
    ],
  },
  {
    id: 'other-e-waste',
    name: 'Other E-Waste',
    description: 'Medical electronics, measuring instruments, solar inverters, and assorted scrap.',
    icon: 'Box',
    displayOrder: 9,
    subcategories: [
      { id: 'assorted-electronic-scrap', name: 'Assorted Electronic Scrap', defaultHazardClassification: 'LOW' },
      { id: 'photovoltaic-inverters', name: 'Solar Inverters & Power Blocks', defaultHazardClassification: 'MODERATE' },
    ],
  },
];

const seedMaterials = [
  // 1. Mobile Devices
  {
    materialCode: 'MAT-MOB-001',
    name: 'Smartphones (High-Grade Touchscreen)',
    categoryId: 'mobile-devices',
    categoryName: 'Mobile Devices',
    subcategoryId: 'smartphones',
    subcategoryName: 'Smartphones',
    description: '[DEVELOPMENT SEED DATA] Modern Android & iOS touchscreen mobile devices containing high gold, silver, copper, and palladium PCB concentrations.',
    imageUrl: 'https://images.unsplash.com/photo-1511707171634-5f897ff025a5?auto=format&fit=crop&w=600&q=80',
    specifications: [
      { key: 'Gold Content', value: '~350 mg / kg' },
      { key: 'Silver Content', value: '~3.5 g / kg' },
      { key: 'Copper Recovery', value: '~130 g / kg' },
      { key: 'Rare Earth Elements', value: 'Neodymium magnets in speaker/haptics' },
    ],
    hazardClassification: 'MODERATE',
    hazardousSubstances: ['Lithium-ion battery', 'Cobalt', 'Lead trace in older solder', 'Brominated flame retardants'],
    recyclingMethod: 'Hydrometallurgical extraction and mechanical disassembling',
    safetyInstructions: [
      'Do not pierce, bend, or incinerate lithium-ion battery compartments',
      'Tape exposed connector terminals to avoid short circuits',
      'Store in dry, temperature-controlled environment away from flammables',
    ],
    unit: 'UNIT',
    basePricePerUnit: 250,
    conditionMultipliers: {
      brandNew: 1.5,
      working: 1.0,
      minorFlaws: 0.8,
      broken: 0.5,
      scrapOnly: 0.3,
    },
    minWeightKg: 0.15,
    maxWeightKg: 0.5,
  },
  {
    materialCode: 'MAT-MOB-002',
    name: 'Feature Phones & Keypad Devices',
    categoryId: 'mobile-devices',
    categoryName: 'Mobile Devices',
    subcategoryId: 'feature-phones',
    subcategoryName: 'Feature Phones',
    description: '[DEVELOPMENT SEED DATA] Legacy 2G/3G keypad handsets with high precious metal yield in connectors and gold-plated pins.',
    imageUrl: 'https://images.unsplash.com/photo-1580910051074-3eb694886505?auto=format&fit=crop&w=600&q=80',
    specifications: [
      { key: 'Gold Content', value: '~400 mg / kg' },
      { key: 'Plastic vs Metal', value: '45% ABS Plastic, 40% PCB/Metals' },
    ],
    hazardClassification: 'LOW',
    hazardousSubstances: ['Lithium-ion / Ni-MH batteries', 'Flame retardants'],
    recyclingMethod: 'Mechanical shredding and density separation',
    safetyInstructions: ['Remove battery pack before crushing or batch transport', 'Keep away from open flames and moisture'],
    unit: 'UNIT',
    basePricePerUnit: 80,
    conditionMultipliers: {
      brandNew: 1.2,
      working: 1.0,
      minorFlaws: 0.85,
      broken: 0.6,
      scrapOnly: 0.4,
    },
    minWeightKg: 0.1,
    maxWeightKg: 0.3,
  },

  // 2. Computers
  {
    materialCode: 'MAT-CMP-001',
    name: 'Laptops & Notebooks',
    categoryId: 'computers',
    categoryName: 'Computers',
    subcategoryId: 'laptops',
    subcategoryName: 'Laptops & Notebooks',
    description: '[DEVELOPMENT SEED DATA] Portable computing systems with aluminum or magnesium frames, multi-layer motherboards, RAM, and display panels.',
    imageUrl: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=600&q=80',
    specifications: [
      { key: 'Average Weight', value: '1.5 - 2.8 kg' },
      { key: 'Precious Metals', value: 'High grade motherboards with gold edge connectors' },
      { key: 'Recyclability Rate', value: 'Up to 92% by mass' },
    ],
    hazardClassification: 'MODERATE',
    hazardousSubstances: ['Lithium-polymer pouch cells', 'Mercury in CCFL backlights (older models)', 'Arsenic in semiconductors'],
    recyclingMethod: 'Manual disassembly for component harvesting followed by pyrometallurgical refining',
    safetyInstructions: [
      'Discharge battery if possible; isolate swollen battery cells immediately',
      'Wear protective glasses when handling cracked LCD/OLED panels',
      'Stack with soft separators to avoid puncture to batteries',
    ],
    unit: 'UNIT',
    basePricePerUnit: 750,
    conditionMultipliers: {
      brandNew: 1.6,
      working: 1.0,
      minorFlaws: 0.75,
      broken: 0.45,
      scrapOnly: 0.25,
    },
    minWeightKg: 1.0,
    maxWeightKg: 4.0,
  },

  // 3. Consumer Electronics
  {
    materialCode: 'MAT-CE-001',
    name: 'LED / LCD Displays & Monitors',
    categoryId: 'consumer-electronics',
    categoryName: 'Consumer Electronics',
    subcategoryId: 'monitors',
    subcategoryName: 'Monitors & Displays',
    description: '[DEVELOPMENT SEED DATA] Flat panel computer monitors and smart TV units with backlighting modules and drive boards.',
    imageUrl: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=600&q=80',
    specifications: [
      { key: 'Indium Tin Oxide', value: 'Recoverable transparent conductive coating' },
      { key: 'Chassis Material', value: 'ABS / Polycarbonate + Steel casing' },
    ],
    hazardClassification: 'MODERATE',
    hazardousSubstances: ['Mercury vapour (older CCFL bulbs)', 'Liquid crystals', 'Lead glass'],
    recyclingMethod: 'Laser cutting for panel separation and specialized mercury extraction',
    safetyInstructions: [
      'Handle screens upright; do not stack horizontally without structural support',
      'Never attempt to crush fluorescent backlight tubes open without capture equipment',
    ],
    unit: 'UNIT',
    basePricePerUnit: 350,
    conditionMultipliers: {
      brandNew: 1.4,
      working: 1.0,
      minorFlaws: 0.7,
      broken: 0.35,
      scrapOnly: 0.2,
    },
    minWeightKg: 2.0,
    maxWeightKg: 15.0,
  },

  // 4. Batteries
  {
    materialCode: 'MAT-BAT-001',
    name: 'Lithium-Ion & Li-Polymer Battery Packs',
    categoryId: 'batteries',
    categoryName: 'Batteries',
    subcategoryId: 'lithium-batteries',
    subcategoryName: 'Lithium Batteries',
    description: '[DEVELOPMENT SEED DATA] Rechargeable power packs from electric vehicles, smartphones, laptops, power tools, and UPS banks.',
    imageUrl: 'https://images.unsplash.com/photo-1619641270217-1070d55e8c15?auto=format&fit=crop&w=600&q=80',
    specifications: [
      { key: 'Cobalt Recovery', value: '15 - 20% by mass' },
      { key: 'Lithium Carbonate Eq.', value: '5 - 7%' },
      { key: 'Nickel Content', value: '25 - 40% in NMC chemistry' },
    ],
    hazardClassification: 'CRITICAL',
    hazardousSubstances: ['Volatile organic electrolyte', 'Flammable solvents', 'Cobalt oxide', 'Lithium hexafluorophosphate'],
    recyclingMethod: 'Inert atmosphere pyrometallurgical thermal deactivation and hydrometallurgical leaching',
    safetyInstructions: [
      'DANGER: Risk of thermal runaway and energetic venting if punctured or deformed',
      'Insulate every individual terminal with heavy non-conductive electrical tape',
      'Maintain sand bucket or Class D fire extinguisher nearby',
      'Store in dedicated ventilated vermiculite-lined metal drums below 25°C',
    ],
    unit: 'KG',
    basePricePerUnit: 140,
    conditionMultipliers: {
      brandNew: 1.3,
      working: 1.0,
      minorFlaws: 0.8,
      broken: 0.4,
      scrapOnly: 0.25,
    },
    minWeightKg: 0.5,
    maxWeightKg: 200.0,
  },
  {
    materialCode: 'MAT-BAT-002',
    name: 'Industrial Lead-Acid Storage Batteries',
    categoryId: 'batteries',
    categoryName: 'Batteries',
    subcategoryId: 'lead-acid-batteries',
    subcategoryName: 'Lead-Acid Batteries',
    description: '[DEVELOPMENT SEED DATA] Heavy duty batteries from automotive starting systems, solar inverters, and telecom backup.',
    imageUrl: 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=600&q=80',
    specifications: [
      { key: 'Metallic Lead & Oxide', value: '~60% by weight' },
      { key: 'Sulfuric Acid', value: '~35% (Specific gravity 1.28)' },
    ],
    hazardClassification: 'CRITICAL',
    hazardousSubstances: ['Concentrated Sulfuric Acid', 'Lead Paste', 'Toxic Lead Sulfate'],
    recyclingMethod: 'Rotary furnace lead smelting with automated acid neutralization',
    safetyInstructions: [
      'Acid Resistant PPE (apron, face shield, heavy rubber gloves) mandatory',
      'Never invert or tilt past 45 degrees to prevent corrosive acid spillage',
      'Store on acid-impermeable bunded plastic containment pallets',
    ],
    unit: 'KG',
    basePricePerUnit: 95,
    conditionMultipliers: {
      brandNew: 1.15,
      working: 1.0,
      minorFlaws: 0.9,
      broken: 0.75,
      scrapOnly: 0.65,
    },
    minWeightKg: 5.0,
    maxWeightKg: 500.0,
  },

  // 5. Electrical Equipment
  {
    materialCode: 'MAT-ELE-001',
    name: 'Insulated Copper Cable & Wire Harnesses',
    categoryId: 'electrical-equipment',
    categoryName: 'Electrical Equipment',
    subcategoryId: 'copper-cables',
    subcategoryName: 'Cables & Wire Harnesses',
    description: '[DEVELOPMENT SEED DATA] Mixed copper wire bundles from networking, industrial machinery, and household installations.',
    imageUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80',
    specifications: [
      { key: 'Copper Recovery (Bright Wire)', value: '45 - 65% depending on gauge' },
      { key: 'Insulation', value: 'PVC or XLPE recyclable polymers' },
    ],
    hazardClassification: 'LOW',
    hazardousSubstances: ['Lead stabilizers in older PVC jackets', 'Plasticizers'],
    recyclingMethod: 'Cold blade stripping and granulator acoustic density air tables',
    safetyInstructions: [
      'Do not burn cables open-air: releasing dioxins and furans is illegal and hazardous',
      'Cut off oversized steel brackets prior to high-speed granulating',
    ],
    unit: 'KG',
    basePricePerUnit: 380,
    conditionMultipliers: {
      brandNew: 1.15,
      working: 1.0,
      minorFlaws: 0.95,
      broken: 0.85,
      scrapOnly: 0.75,
    },
    minWeightKg: 1.0,
    maxWeightKg: 1000.0,
  },

  // 6. Circuit Boards
  {
    materialCode: 'MAT-PCB-001',
    name: 'High-Grade Telecom & Server PCBs',
    categoryId: 'circuit-boards',
    categoryName: 'Circuit Boards',
    subcategoryId: 'telecom-boards',
    subcategoryName: 'Telecom & Server PCBs',
    description: '[DEVELOPMENT SEED DATA] Multi-layer gold-fingered telecom and datacenter server printed circuit boards with high precious metal yield.',
    imageUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=600&q=80',
    specifications: [
      { key: 'Gold Content', value: '250 - 350 grams / ton' },
      { key: 'Palladium', value: '30 - 50 grams / ton' },
      { key: 'Copper', value: '18 - 24% by mass' },
    ],
    hazardClassification: 'HIGH',
    hazardousSubstances: ['Lead solder', 'Beryllium oxide', 'Brominated flame retardants'],
    recyclingMethod: 'Precious metal hydrometallurgical electro-refining and cyanide-free chemical leaching',
    safetyInstructions: [
      'Store in dry enclosed spaces to prevent rain leaching',
      'Wear nitrile or cut-resistant gloves during handling',
    ],
    unit: 'KG',
    basePricePerUnit: 520,
    conditionMultipliers: {
      brandNew: 1.1,
      working: 1.0,
      minorFlaws: 0.95,
      broken: 0.85,
      scrapOnly: 0.75,
    },
    minWeightKg: 0.5,
    maxWeightKg: 200.0,
  },

  // 7. Networking Equipment
  {
    materialCode: 'MAT-NET-001',
    name: 'Enterprise Network Switches & Routers',
    categoryId: 'networking-equipment',
    categoryName: 'Networking Equipment',
    subcategoryId: 'routers-switches',
    subcategoryName: 'Routers & Managed Switches',
    description: '[DEVELOPMENT SEED DATA] 1U/2U rackmount network switches, SFP transceiver cages, copper ports, and power supplies.',
    imageUrl: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=600&q=80',
    specifications: [
      { key: 'Chassis', value: 'Cold rolled electro-galvanized steel (65%)' },
      { key: 'Boards', value: 'High grade networking router board with heatsinks' },
    ],
    hazardClassification: 'LOW',
    hazardousSubstances: ['Lead solder traces', 'Electrolytic capacitors'],
    recyclingMethod: 'Chassis shearing and high-frequency circuit separation',
    safetyInstructions: ['Discharge capacitors before opening chassis power supplies'],
    unit: 'UNIT',
    basePricePerUnit: 450,
    conditionMultipliers: {
      brandNew: 1.4,
      working: 1.0,
      minorFlaws: 0.8,
      broken: 0.5,
      scrapOnly: 0.35,
    },
    minWeightKg: 1.5,
    maxWeightKg: 20.0,
  },

  // 8. Printers and Peripherals
  {
    materialCode: 'MAT-PRN-001',
    name: 'Commercial Laser Printers & Scanners',
    categoryId: 'printers-peripherals',
    categoryName: 'Printers and Peripherals',
    subcategoryId: 'laser-printers',
    subcategoryName: 'Laser Printers & Copiers',
    description: '[DEVELOPMENT SEED DATA] Office laser imaging equipment, toner chassis, optical scanner glass, stepper motors, and logic boards.',
    imageUrl: 'https://images.unsplash.com/photo-1612815154858-60aa4c59eaa6?auto=format&fit=crop&w=600&q=80',
    specifications: [
      { key: 'Plastics', value: 'ABS and Polystyrene casing' },
      { key: 'Motors', value: 'Neodymium stepper motors + copper coils' },
    ],
    hazardClassification: 'MODERATE',
    hazardousSubstances: ['Respirable carbon black toner powder', 'Ozone filters'],
    recyclingMethod: 'HEPA toner evacuation followed by magnetic ferrous and polymer sorting',
    safetyInstructions: [
      'Do not breach toner cartridges open-air without HEPA vacuum suction',
      'Wear N95 or dust mask when dismantling toner hopper assemblies',
    ],
    unit: 'UNIT',
    basePricePerUnit: 320,
    conditionMultipliers: {
      brandNew: 1.3,
      working: 1.0,
      minorFlaws: 0.7,
      broken: 0.4,
      scrapOnly: 0.25,
    },
    minWeightKg: 4.0,
    maxWeightKg: 40.0,
  },

  // 9. Other E-Waste
  {
    materialCode: 'MAT-OTH-001',
    name: 'Assorted Mixed Electronic Scrap',
    categoryId: 'other-e-waste',
    categoryName: 'Other E-Waste',
    subcategoryId: 'assorted-electronic-scrap',
    subcategoryName: 'Assorted Electronic Scrap',
    description: '[DEVELOPMENT SEED DATA] Mixed residential and commercial small electronics: chargers, remote controls, adapters, and peripherals.',
    imageUrl: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=600&q=80',
    specifications: [
      { key: 'Ferrous Metals', value: '~35%' },
      { key: 'Copper / Brass', value: '~12%' },
      { key: 'Plastics', value: '~40%' },
    ],
    hazardClassification: 'LOW',
    hazardousSubstances: ['Capacitors', 'Soldering residue'],
    recyclingMethod: 'Eddy-current non-ferrous recovery and optical polymer sorting',
    safetyInstructions: ['Sort battery packs out of general bin to prevent fire'],
    unit: 'KG',
    basePricePerUnit: 45,
    conditionMultipliers: {
      brandNew: 1.1,
      working: 1.0,
      minorFlaws: 0.9,
      broken: 0.8,
      scrapOnly: 0.7,
    },
    minWeightKg: 1.0,
    maxWeightKg: 1000.0,
  },
];

async function seedCatalog() {
  try {
    // 1. Seed Categories
    for (const cat of seedCategories) {
      await Category.findOneAndUpdate({ id: cat.id }, { $set: cat }, { upsert: true, new: true });
    }
    console.log(`[Catalog] Synchronized ${seedCategories.length} standard e-waste categories.`);

    // 2. Seed Materials
    for (const matData of seedMaterials) {
      const existing = await Material.findOne({ materialCode: matData.materialCode });
      if (!existing) {
        const mat = new Material(matData);
        await mat.save();

        await PriceHistory.create({
          materialId: mat._id,
          materialName: mat.name,
          materialCode: mat.materialCode,
          previousPrice: mat.basePricePerUnit,
          newPrice: mat.basePricePerUnit,
          changedBy: 'EcoLinkr Seed Engine',
          reason: 'Initial development catalog baseline',
        });
      }
    }
    console.log(`[Catalog] Synchronized ${seedMaterials.length} development catalog materials.`);
  } catch (error) {
    console.error('[Catalog] Error during catalog seeding:', error);
  }
}

module.exports = { seedCatalog, seedCategories, seedMaterials };
