const Listing = require('./models/Listing');

const seedListings = [
  {
    collectorId: 'seed-collector-1',
    collectorName: 'Rahul Sharma',
    collectorEmail: 'collector@ecolinkr.com',
    collectorPhone: '+91 9811122233',
    title: 'Batch of 12 Used Smartphones & Android Boards',
    categoryId: 'mobile-devices',
    categoryName: 'Mobile Devices',
    materialName: 'Smartphones (High-Grade Touchscreen)',
    description: 'Bulk lot of 12 smartphones collected from residential drives across South Delhi. Screens intact, power testing positive for 8 units, remainder for board scrap.',
    weight: 2.4,
    quantity: 12,
    unit: 'UNIT',
    condition: 'working',
    estimatedValue: 3000,
    photos: [
      'https://images.unsplash.com/photo-1511707171634-5f897ff025a5?auto=format&fit=crop&w=600&q=80',
    ],
    location: {
      address: '42 Green Park Extension, New Delhi',
      city: 'New Delhi',
      state: 'Delhi',
      pincode: '110016',
      coordinates: { lat: 28.5584, lng: 77.2023 },
    },
    status: 'AVAILABLE',
    offersCount: 0,
  },
  {
    collectorId: 'seed-collector-1',
    collectorName: 'Rahul Sharma',
    collectorEmail: 'collector@ecolinkr.com',
    collectorPhone: '+91 9811122233',
    title: '5 Discarded Business Laptops (Intel Core i5/i7)',
    categoryId: 'computers',
    categoryName: 'Computers',
    materialName: 'Laptops & Notebooks',
    description: 'Decommissioned office workstations. Batteries disconnected and stored safely according to hazard guidelines. RAM and hard drives extracted.',
    weight: 11.5,
    quantity: 5,
    unit: 'UNIT',
    condition: 'minorFlaws',
    estimatedValue: 2800,
    photos: [
      'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=600&q=80',
    ],
    location: {
      address: 'Nehru Place IT Market, New Delhi',
      city: 'New Delhi',
      state: 'Delhi',
      pincode: '110019',
      coordinates: { lat: 28.5492, lng: 77.2529 },
    },
    status: 'AVAILABLE',
    offersCount: 0,
  },
  {
    collectorId: 'seed-collector-2',
    collectorName: 'Priya Patel',
    collectorEmail: 'priya@collector.org',
    collectorPhone: '+91 9822334455',
    title: '45kg Industrial Server Motherboards & High Grade PCBs',
    categoryId: 'computers',
    categoryName: 'Computers',
    materialName: 'Computer Motherboards & Server PCBs',
    description: 'Clean Grade A gold connector server motherboards from data center server refresh. Heavy copper and gold content.',
    weight: 45.0,
    quantity: 1,
    unit: 'KG',
    condition: 'working',
    estimatedValue: 18900,
    photos: [
      'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=600&q=80',
    ],
    location: {
      address: 'Cyber Hub Phase 2, Gurugram',
      city: 'Gurugram',
      state: 'Haryana',
      pincode: '122002',
      coordinates: { lat: 28.4952, lng: 77.0892 },
    },
    status: 'AVAILABLE',
    offersCount: 0,
  },
  {
    collectorId: 'seed-collector-2',
    collectorName: 'Priya Patel',
    collectorEmail: 'priya@collector.org',
    collectorPhone: '+91 9822334455',
    title: '30kg EV & Solar Inverter Lithium-Ion Packs',
    categoryId: 'batteries',
    categoryName: 'Batteries',
    materialName: 'Lithium-Ion & Li-Polymer Battery Packs',
    description: 'Terminals fully insulated with non-conductive safety tape. Stored in flame-retardant container. Ideal for hydrometallurgical cobalt and lithium recycling.',
    weight: 30.0,
    quantity: 1,
    unit: 'KG',
    condition: 'scrapOnly',
    estimatedValue: 4200,
    photos: [
      'https://images.unsplash.com/photo-1619641270217-1070d55e8c15?auto=format&fit=crop&w=600&q=80',
    ],
    location: {
      address: 'Sector 62, Noida Electronic City',
      city: 'Noida',
      state: 'Uttar Pradesh',
      pincode: '201309',
      coordinates: { lat: 28.628, lng: 77.3649 },
    },
    status: 'AVAILABLE',
    offersCount: 0,
  },
];

async function seedMarketplace() {
  try {
    const count = await Listing.countDocuments();
    if (count === 0) {
      await Listing.insertMany(seedListings);
      console.log(`Seeded ${seedListings.length} marketplace listings.`);
    }
  } catch (error) {
    console.error('Error seeding marketplace:', error);
  }
}

module.exports = { seedMarketplace };
