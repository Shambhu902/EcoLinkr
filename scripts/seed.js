#!/usr/bin/env node
/**
 * EcoLinkr — pan-India dummy data seeder.
 *
 *   node scripts/seed.js          # (re)seed
 *   node scripts/seed.js --clean  # only remove previously seeded data
 *
 * - Additive: never touches documents it didn't create. Every inserted doc carries
 *   `_seed: 'in-v1'`, and re-running first deletes only docs with that tag.
 * - Deterministic (seeded PRNG) so reruns produce the same data.
 * - All seeded accounts share the password:  Seed@1234
 * - Reads Mongo URIs from backend/{auth,catalog,marketplace}/.env
 */
const path = require('path');
const crypto = require('crypto');
const BACKEND = path.join(__dirname, '..', 'backend');
const req = (m) => require(require.resolve(m, { paths: [path.join(BACKEND, 'auth')] }));
const mongoose = req('mongoose');
const bcrypt = req('bcrypt');
const dotenv = req('dotenv');

const TAG = 'in-v1';
const PASSWORD = 'Seed@1234';
const CLEAN_ONLY = process.argv.includes('--clean');

// ---------- deterministic random ----------
let _s = 20260101;
const rnd = () => {
  _s |= 0; _s = (_s + 0x6d2b79f5) | 0;
  let t = Math.imul(_s ^ (_s >>> 15), 1 | _s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const pick = (a) => a[Math.floor(rnd() * a.length)];
const int = (lo, hi) => lo + Math.floor(rnd() * (hi - lo + 1));
const digits = (n) => Array.from({ length: n }, () => int(0, 9)).join('');
const hex = (n) => crypto.randomBytes(n).toString('hex');
const daysAgo = (d, jitterH = 0) => new Date(Date.now() - d * 864e5 - int(0, jitterH) * 36e5);
const oid = () => new mongoose.Types.ObjectId();
const phone = () => '+91' + pick(['98', '97', '99', '96', '91', '88', '70', '63', '75']) + digits(8);

// ---------- India geography ----------
const CITIES = {
  Mumbai: { state: 'Maharashtra', lat: 19.076, lng: 72.8777, areas: [['Andheri East', '400069'], ['Bhiwandi MIDC', '421302'], ['Ghatkopar West', '400086'], ['Vashi', '400703']] },
  Pune: { state: 'Maharashtra', lat: 18.5204, lng: 73.8567, areas: [['Hinjewadi Phase 2', '411057'], ['Pimpri-Chinchwad', '411018'], ['Kothrud', '411038']] },
  Nagpur: { state: 'Maharashtra', lat: 21.1458, lng: 79.0882, areas: [['Sitabuldi', '440012'], ['Hingna MIDC', '440016']] },
  Delhi: { state: 'Delhi', lat: 28.6139, lng: 77.209, areas: [['Nehru Place', '110019'], ['Mayapuri', '110064'], ['Lajpat Nagar', '110024'], ['Seelampur', '110053']] },
  Noida: { state: 'Uttar Pradesh', lat: 28.5355, lng: 77.391, areas: [['Sector 63', '201301'], ['Sector 18', '201301']] },
  Lucknow: { state: 'Uttar Pradesh', lat: 26.8467, lng: 80.9462, areas: [['Aminabad', '226018'], ['Gomti Nagar', '226010']] },
  Bengaluru: { state: 'Karnataka', lat: 12.9716, lng: 77.5946, areas: [['Whitefield', '560066'], ['Peenya Industrial Area', '560058'], ['Koramangala', '560034']] },
  Hyderabad: { state: 'Telangana', lat: 17.385, lng: 78.4867, areas: [['Madhapur', '500081'], ['Jeedimetla', '500055'], ['Secunderabad', '500003']] },
  Chennai: { state: 'Tamil Nadu', lat: 13.0827, lng: 80.2707, areas: [['Ambattur', '600053'], ['T. Nagar', '600017'], ['Guindy', '600032']] },
  Coimbatore: { state: 'Tamil Nadu', lat: 11.0168, lng: 76.9558, areas: [['Peelamedu', '641004'], ['Ganapathy', '641006']] },
  Kochi: { state: 'Kerala', lat: 9.9312, lng: 76.2673, areas: [['Kakkanad', '682030'], ['Edappally', '682024']] },
  Kolkata: { state: 'West Bengal', lat: 22.5726, lng: 88.3639, areas: [['Salt Lake Sector V', '700091'], ['Chandni Chowk', '700072'], ['Howrah', '711101']] },
  Guwahati: { state: 'Assam', lat: 26.1445, lng: 91.7362, areas: [['Paltan Bazaar', '781008'], ['Beltola', '781028']] },
  Bhubaneswar: { state: 'Odisha', lat: 20.2961, lng: 85.8245, areas: [['Patia', '751024'], ['Saheed Nagar', '751007']] },
  Patna: { state: 'Bihar', lat: 25.5941, lng: 85.1376, areas: [['Boring Road', '800001'], ['Kankarbagh', '800020']] },
  Ranchi: { state: 'Jharkhand', lat: 23.3441, lng: 85.3096, areas: [['Lalpur', '834001']] },
  Ahmedabad: { state: 'Gujarat', lat: 23.0225, lng: 72.5714, areas: [['Naroda GIDC', '382330'], ['Vatva GIDC', '382445'], ['Navrangpura', '380009']] },
  Surat: { state: 'Gujarat', lat: 21.1702, lng: 72.8311, areas: [['Sachin GIDC', '394230'], ['Varachha', '395006']] },
  Jaipur: { state: 'Rajasthan', lat: 26.9124, lng: 75.7873, areas: [['Sitapura Industrial Area', '302022'], ['Malviya Nagar', '302017']] },
  Indore: { state: 'Madhya Pradesh', lat: 22.7196, lng: 75.8577, areas: [['Pithampur', '454775'], ['Palasia', '452001']] },
  Bhopal: { state: 'Madhya Pradesh', lat: 23.2599, lng: 77.4126, areas: [['New Market', '462003']] },
  Visakhapatnam: { state: 'Andhra Pradesh', lat: 17.6868, lng: 83.2185, areas: [['Gajuwaka', '530026']] },
  Chandigarh: { state: 'Chandigarh', lat: 30.7333, lng: 76.7794, areas: [['Industrial Area Phase 1', '160002']] },
  Dehradun: { state: 'Uttarakhand', lat: 30.3165, lng: 78.0322, areas: [['Rajpur Road', '248001']] },
};
const loc = (city) => {
  const c = CITIES[city];
  const [area, pincode] = pick(c.areas);
  return {
    address: `${int(1, 240)}, ${area}`,
    city, state: c.state, pincode,
    coordinates: { lat: +(c.lat + (rnd() - 0.5) * 0.08).toFixed(5), lng: +(c.lng + (rnd() - 0.5) * 0.08).toFixed(5) },
  };
};
const STATE_CODE = { Maharashtra: '27', Delhi: '07', 'Uttar Pradesh': '09', Karnataka: '29', Telangana: '36', 'Tamil Nadu': '33', Kerala: '32', 'West Bengal': '19', Assam: '18', Odisha: '21', Bihar: '10', Jharkhand: '20', Gujarat: '24', Rajasthan: '08', 'Madhya Pradesh': '23', 'Andhra Pradesh': '37', Chandigarh: '04', Uttarakhand: '05' };
const STATE_ABBR = { Maharashtra: 'MH', Delhi: 'DL', 'Uttar Pradesh': 'UP', Karnataka: 'KA', Telangana: 'TS', 'Tamil Nadu': 'TN', Kerala: 'KL', 'West Bengal': 'WB', Assam: 'AS', Odisha: 'OD', Bihar: 'BR', Jharkhand: 'JH', Gujarat: 'GJ', Rajasthan: 'RJ', 'Madhya Pradesh': 'MP', 'Andhra Pradesh': 'AP', Chandigarh: 'CH', Uttarakhand: 'UK' };

// ---------- people ----------
// [name, city, email, upi-handle]
const COLLECTORS = [
  ['Rohit Deshmukh', 'Pune'], ['Priya Nair', 'Kochi'], ['Mohammed Irfan Qureshi', 'Mumbai'], ['Lakshmi Venkataraman', 'Chennai'],
  ['Arjun Reddy Gollapudi', 'Hyderabad'], ['Sourav Chatterjee', 'Kolkata'], ['Kavita Joshi', 'Jaipur'], ['Imran Sheikh', 'Delhi'],
  ['Harshad Patel', 'Ahmedabad'], ['Nandini Gowda', 'Bengaluru'], ['Biswajit Das', 'Bhubaneswar'], ['Sandeep Yadav', 'Lucknow'],
  ['Fatima Begum', 'Guwahati'], ['Vijay Anand Murugesan', 'Coimbatore'], ['Pankaj Mishra', 'Patna'], ['Shruti Kulkarni', 'Nagpur'],
  ['Joseph Thomas Kurian', 'Kochi'], ['Ritu Agarwal', 'Noida'], ['Dilip Bhoi', 'Ranchi'], ['Megha Thakkar', 'Surat'],
  ['Syed Abdul Rahman', 'Hyderabad'], ['Anita Chauhan', 'Dehradun'], ['Tushar Jain', 'Indore'], ['Bhavna Solanki', 'Vadodara' in CITIES ? 'Vadodara' : 'Ahmedabad'],
  ['Naveen Prasad', 'Visakhapatnam'], ['Jyoti Kumari', 'Bhopal'], ['Karthik Subramaniam', 'Chennai'], ['Rekha Pillai', 'Mumbai'],
];
const RECYCLERS = [
  // company, contact, city, accepted categories, status
  ['Bharat Reclaim Industries Pvt Ltd', 'Sanjay Kulkarni', 'Mumbai', ['it-telecom', 'circuit-boards', 'consumer-electronics'], 'VERIFIED'],
  ['Sahyadri E-Waste Solutions LLP', 'Amol Pawar', 'Pune', ['batteries', 'large-appliances', 'small-appliances'], 'VERIFIED'],
  ['Yamuna Metals & Recycling Co.', 'Rakesh Gupta', 'Delhi', ['circuit-boards', 'electrical-equipment', 'it-telecom'], 'VERIFIED'],
  ['Silicon Valley Scrap Traders', 'Manjunath Hegde', 'Bengaluru', ['it-telecom', 'computers', 'mobile-devices'], 'VERIFIED'],
  ['Deccan GreenCycle Pvt Ltd', 'Venkat Rao Chinta', 'Hyderabad', ['batteries', 'it-telecom', 'large-appliances'], 'VERIFIED'],
  ['Cauvery Ewaste Management', 'Senthil Kumar Palanisamy', 'Chennai', ['consumer-electronics', 'small-appliances', 'batteries'], 'VERIFIED'],
  ['Hooghly Circuit Recovery', 'Debashis Banerjee', 'Kolkata', ['circuit-boards', 'electrical-equipment'], 'VERIFIED'],
  ['Marwar Metal Refiners', 'Dinesh Rathore', 'Jaipur', ['electrical-equipment', 'batteries-cables', 'large-appliances'], 'VERIFIED'],
  ['Kerala Haritham Recyclers', 'Biju Mathew', 'Kochi', ['consumer-electronics', 'mobile-devices'], 'PENDING'],
  ['Gujarat Urban Mining Pvt Ltd', 'Jignesh Desai', 'Ahmedabad', ['batteries', 'circuit-boards'], 'REJECTED'],
];
const BANKS = [['HDFC Bank', 'HDFC0'], ['State Bank of India', 'SBIN0'], ['ICICI Bank', 'ICIC0'], ['Punjab National Bank', 'PUNB0'], ['Bank of Baroda', 'BARB0'], ['Axis Bank', 'UTIB0'], ['Canara Bank', 'CNRB0'], ['Kotak Mahindra Bank', 'KKBK0']];
const UPI = ['okhdfcbank', 'oksbi', 'okicici', 'okaxis', 'ybl', 'paytm', 'ibl', 'apl'];
const slug = (n) => n.toLowerCase().replace(/[^a-z ]/g, '').trim().split(/\s+/);
const MAIL = ['gmail.com', 'gmail.com', 'gmail.com', 'yahoo.in', 'rediffmail.com', 'outlook.com', 'hotmail.com'];

async function main() {
  const conns = {};
  for (const [key, db] of [['auth', 'ecolinkr_auth'], ['catalog', 'ecolinkr_catalog'], ['marketplace', 'ecolinkr_marketplace']]) {
    dotenv.config({ path: path.join(BACKEND, key, '.env'), override: true, quiet: true });
    const uri = process.env.MONGODB_URI;
    if (!uri) throw new Error(`MONGODB_URI missing in backend/${key}/.env`);
    conns[key] = await mongoose.createConnection(uri, { dbName: process.env.MONGODB_DB_NAME || db }).asPromise();
  }
  const col = (k, n) => conns[k].db.collection(n);
  const C = {
    users: col('auth', 'users'), categories: col('catalog', 'categories'), materials: col('catalog', 'materials'),
    pricingrules: col('catalog', 'pricingrules'), pricehistories: col('catalog', 'pricehistories'),
    listings: col('marketplace', 'listings'), offers: col('marketplace', 'offers'),
    transactions: col('marketplace', 'transactions'), payments: col('marketplace', 'payments'),
  };

  // --- clean previous seed ---
  for (const [n, c] of Object.entries(C)) {
    const r = await c.deleteMany({ _seed: TAG });
    if (r.deletedCount) console.log(`  cleaned ${r.deletedCount} ${n}`);
  }
  if (CLEAN_ONLY) return finish(conns, 'Cleaned.');

  const now = new Date();
  const stamp = (o, createdAt = now) => ({ ...o, _seed: TAG, createdAt, updatedAt: createdAt, __v: 0 });
  const hash = await bcrypt.hash(PASSWORD, 10);

  // --- catalog: India-market materials (reuse existing categories) ---
  const catRows = await C.categories.find({}).toArray();
  const catName = (id) => catRows.find((c) => c.id === id)?.name;
  const subName = (cid, sid) => catRows.find((c) => c.id === cid)?.subcategories?.find((s) => s.id === sid)?.name;
  const M = (code, name, cid, sid, base, unit, hazard, desc, subs, method) => ({
    materialCode: code, name, categoryId: cid, categoryName: catName(cid) || cid, subcategoryId: sid, subcategoryName: subName(cid, sid) || sid,
    description: desc, imageUrl: '', images: [],
    specifications: [{ key: 'Typical Indian brands', value: 'see description' }],
    acceptedConditions: ['working', 'minorFlaws', 'broken', 'scrapOnly'],
    conditionMultipliers: { brandNew: 1.25, working: 1.0, minorFlaws: 0.75, broken: 0.45, scrapOnly: 0.25 },
    hazardClassification: hazard, hazardousSubstances: subs, recyclingMethod: method,
    safetyInstructions: ['Wear gloves while handling', 'Do not burn or break open'], unit, basePricePerUnit: base,
    minWeightKg: 0.1, maxWeightKg: 1000, isActive: true,
  });
  const INDIA_MATERIALS = [
    M('IN-AC-001', 'Split / Window Air Conditioner (Scrap Unit)', 'large-appliances', 'air-conditioners', 1800, 'UNIT', 'HIGH', 'Old 1–2 ton split or window ACs (Voltas, Blue Star, Hitachi, LG, Daikin). Copper coil + compressor value. Refrigerant gas must be recovered by authorised recycler.', ['R22/R410A refrigerant', 'Compressor oil'], 'Refrigerant recovery, copper/aluminium coil stripping'),
    M('IN-FRG-001', 'Refrigerator / Double-Door Fridge (Scrap)', 'large-appliances', 'refrigerators-cooling', 1200, 'UNIT', 'HIGH', 'Single/double door fridges (Godrej, Whirlpool, Samsung). Compressor & copper tubing recoverable.', ['Refrigerant', 'PUF foam (CFC/HCFC)'], 'Degassing, PUF separation, metal shredding'),
    M('IN-WM-001', 'Washing Machine (Semi/Fully Automatic)', 'large-appliances', 'washing-machines', 650, 'UNIT', 'MODERATE', 'Top-load / front-load machines, includes motor and drum.', ['Lead (solder)'], 'Manual dismantling, motor copper recovery'),
    M('IN-MXG-001', 'Mixer Grinder / Juicer (Bulk)', 'small-appliances', 'mixer-grinders', 90, 'UNIT', 'LOW', 'Kitchen mixer grinders (Preethi, Bajaj, Philips, Butterfly) — copper motor windings.', [], 'Motor dismantling, copper recovery'),
    M('IN-INV-001', 'Home Inverter Tubular Battery (Dead)', 'batteries', 'lead-acid-batteries', 82, 'KG', 'HIGH', 'Exide / Luminous / Amaron 150Ah tubular batteries from home inverters. Sold by weight; acid must be drained safely.', ['Sulphuric acid', 'Lead'], 'Lead smelting, acid neutralisation'),
    M('IN-UPS-001', 'UPS / Online UPS Unit', 'electrical-equipment', 'switchgear', 520, 'UNIT', 'MODERATE', 'Office UPS units (APC, Numeric, Microtek) with and without batteries.', ['Lead-acid cells'], 'Battery separation, transformer & PCB recovery'),
    M('IN-CRT-001', 'CRT / Old Television Sets', 'consumer-electronics', 'audio-visual', 130, 'UNIT', 'HIGH', 'Old Onida / BPL / Videocon CRT TVs. Leaded glass handling required.', ['Leaded glass', 'Phosphor'], 'CRT glass separation, PCB recovery'),
    M('IN-STB-001', 'DTH / Cable Set-Top Boxes', 'consumer-electronics', 'audio-visual', 55, 'UNIT', 'LOW', 'Tata Play, Airtel DTH, Dish TV, Hathway set-top boxes with remotes.', [], 'PCB extraction and plastics recovery'),
    M('IN-WIFI-001', 'Broadband ONT / Wi-Fi Routers (ISP returns)', 'it-telecom', 'networking-routers', 70, 'UNIT', 'LOW', 'Jio / Airtel / ACT / BSNL routers and ONTs collected from ISP field teams.', [], 'PCB and plastics recovery'),
    M('IN-IRN-001', 'Electric Iron / Induction Cooktop / Heater', 'small-appliances', 'microwaves-heaters', 60, 'UNIT', 'LOW', 'Small heating appliances; coil + wiring value.', [], 'Dismantling and metal separation'),
  ];
  const baseMat = await C.materials.find({ isActive: true }).toArray();
  for (const m of INDIA_MATERIALS) {
    await C.materials.insertOne(stamp(m, daysAgo(60)));
    await C.pricehistories.insertOne(stamp({ materialId: (await C.materials.findOne({ materialCode: m.materialCode }))._id, materialName: m.name, materialCode: m.materialCode, previousPrice: Math.round(m.basePricePerUnit * 0.92), newPrice: m.basePricePerUnit, percentageChange: 8.7, changedBy: 'Admin', reason: 'Seasonal scrap-market rate (kabadi mandi trend)', effectiveDate: daysAgo(20) }, daysAgo(20)));
  }
  const mats = await C.materials.find({ isActive: true }).toArray();
  const byCode = Object.fromEntries(mats.map((m) => [m.materialCode, m]));

  // --- users ---
  const users = [];
  const usedEmail = new Set();
  const mkEmail = (name) => {
    const [a, b] = slug(name);
    let e;
    do { e = `${a}${rnd() < 0.5 ? '.' : ''}${b || ''}${rnd() < 0.6 ? int(1, 99) : ''}@${pick(MAIL)}`; } while (usedEmail.has(e));
    usedEmail.add(e);
    return e;
  };
  const bank = () => { const [bankName, p] = pick(BANKS); return { bankName, ifscCode: p + digits(6), accountNumber: digits(int(11, 14)) }; };

  const mkUser = (o) => ({
    _id: oid(), password: hash, profilePicture: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
    preferredLanguage: pick(['en', 'hi', 'en']), accountStatus: 'ACTIVE', isEmailVerified: true,
    totalEarnings: 0, preferredPaymentMethod: 'UPI', verificationNotes: '', documents: [], tokenVersion: 0,
    lastLoginAt: daysAgo(int(0, 20)), ...o,
  });

  const admin = mkUser({ name: 'Ananya Iyer', email: 'ananya.iyer.admin@gmail.com', role: 'ADMIN', phone: phone(), verificationStatus: 'VERIFIED', address: { street: 'Koramangala 4th Block', ...loc('Bengaluru'), } });
  admin.address = { street: admin.address.address, city: 'Bengaluru', state: 'Karnataka', pincode: admin.address.pincode, coordinates: admin.address.coordinates };
  users.push(admin);

  const collectors = COLLECTORS.map(([name, city]) => {
    const l = loc(city); const b = bank(); const [a, z] = slug(name);
    return mkUser({
      name, email: mkEmail(name), role: 'COLLECTOR', phone: phone(), verificationStatus: 'VERIFIED',
      address: { street: l.address, city: l.city, state: l.state, pincode: l.pincode, coordinates: l.coordinates },
      preferredPaymentMethod: pick(['UPI', 'UPI', 'UPI', 'BANK_TRANSFER']),
      paymentDetails: { upiId: `${a}${z ? z[0] : ''}${int(1, 99)}@${pick(UPI)}`, ...b },
      accountStatus: rnd() < 0.05 ? 'SUSPENDED' : 'ACTIVE',
      createdAt: daysAgo(int(20, 200)),
    });
  });
  users.push(...collectors);

  const recyclers = RECYCLERS.map(([company, contact, city, cats, status], i) => {
    const l = loc(city); const st = l.state; const b = bank();
    const pan = `${pick(['A', 'B', 'C'])}${pick(['A', 'B', 'K', 'M', 'R', 'S'])}${pick(['A', 'C', 'E', 'G', 'P'])}${pick(['C', 'F'])}${pick(['B', 'M', 'R', 'S'])}${digits(4)}${pick(['A', 'D', 'K', 'N'])}`;
    const gstin = `${STATE_CODE[st]}${pan}${int(1, 3)}Z${pick(['5', '8', 'A', 'K'])}`;
    const cityMates = Object.keys(CITIES).filter((c) => CITIES[c].state === st);
    return mkUser({
      name: contact, email: `${slug(contact)[0]}.${(company.split(' ')[0]).toLowerCase()}@${pick(['gmail.com', 'outlook.com', 'rediffmail.com'])}`.replace(/[^a-z0-9.@]/g, ''),
      role: 'RECYCLER', phone: phone(), companyName: company, contactPerson: contact,
      registrationNumber: gstin, registeredBusinessAddress: `${l.address}, ${l.city}, ${st} - ${l.pincode}`,
      licenseNumber: `SPCB/${STATE_ABBR[st]}/EW/${2019 + int(0, 4)}/${digits(4)}`,
      facilityAddress: `Plot ${int(10, 400)}, ${pick(CITIES[city].areas)[0]}, ${city}, ${st}`,
      address: { street: l.address, city, state: st, pincode: l.pincode, coordinates: l.coordinates },
      acceptedCategories: cats, acceptedMaterials: [], operatingLocations: [...new Set([city, ...cityMates, ...(rnd() < 0.5 ? [pick(Object.keys(CITIES))] : [])])],
      serviceRadiusKm: pick([25, 40, 60, 100, 150]), verificationStatus: status,
      accountStatus: status === 'PENDING' ? 'PENDING_VERIFICATION' : 'ACTIVE',
      verificationNotes: status === 'REJECTED' ? 'SPCB authorisation expired; resubmit renewed certificate.' : status === 'VERIFIED' ? 'GSTIN & SPCB authorisation verified.' : '',
      verifiedAt: status === 'VERIFIED' ? daysAgo(int(10, 120)) : undefined, verifiedBy: status === 'VERIFIED' ? admin._id.toString() : undefined,
      documents: [
        { name: 'SPCB E-Waste Authorisation.pdf', url: 'https://example.com/seed/spcb-auth.pdf', documentType: 'BUSINESS_LICENSE', uploadedAt: daysAgo(130) },
        { name: 'GST Registration Certificate.pdf', url: 'https://example.com/seed/gst.pdf', documentType: 'GST_CERTIFICATE', uploadedAt: daysAgo(130) },
      ],
      paymentDetails: { upiId: '', ...b }, createdAt: daysAgo(int(60, 240)),
    });
  });
  users.push(...recyclers);
  for (const u of users) { if (u.verifiedAt === undefined) delete u.verifiedAt; if (u.verifiedBy === undefined) delete u.verifiedBy; }

  // duplicate-email guard against real accounts
  const taken = new Set((await C.users.find({ email: { $in: users.map((u) => u.email) } }, { projection: { email: 1 } }).toArray()).map((u) => u.email));
  if (taken.size) throw new Error('Seed emails collide with existing users: ' + [...taken].join(', '));
  await C.users.insertMany(users.map((u) => stamp(u, u.createdAt || now)));
  console.log(`  users: 1 admin, ${collectors.length} collectors, ${recyclers.length} recyclers`);

  // --- pricing rules: city multipliers + recycler overrides ---
  const MULT = { Mumbai: 1.08, Delhi: 1.06, Bengaluru: 1.07, Pune: 1.05, Hyderabad: 1.04, Chennai: 1.04, Kolkata: 0.98, Patna: 0.92, Guwahati: 0.93, Ranchi: 0.93, Lucknow: 0.96, Jaipur: 0.99, Ahmedabad: 1.02 };
  const rules = [];
  const keyMats = ['CU-BRIGHT-01', 'PCB-GRADE-B', 'IN-INV-001', 'IN-AC-001', 'MAT-BAT-002'].filter((c) => byCode[c]);
  for (const [city, mult] of Object.entries(MULT)) for (const code of keyMats) {
    rules.push(stamp({ materialId: byCode[code]._id, state: CITIES[city].state, city, locationMultiplier: mult, isActive: true, effectiveFrom: daysAgo(30), updatedBy: 'Admin', notes: `${city} market adjustment` }, daysAgo(30)));
  }
  for (const r of recyclers.filter((x) => x.verificationStatus === 'VERIFIED')) for (const code of keyMats.slice(0, 3)) {
    rules.push(stamp({ materialId: byCode[code]._id, recyclerId: r._id.toString(), recyclerName: r.companyName, customPricePerUnit: Math.round(byCode[code].basePricePerUnit * (1 + (rnd() - 0.3) * 0.15)), isActive: true, effectiveFrom: daysAgo(15), updatedBy: r.companyName, notes: 'Recycler rate card' }, daysAgo(15)));
  }
  await C.pricingrules.insertMany(rules);

  // --- listings ---
  // [materialCode, title, description, weight|qty, condition]  (weight for KG, qty for UNIT)
  const T = [
    ['IN-AC-001', 'Purana 1.5 ton split AC — compressor kharab', 'Voltas 2016 model, cooling nahi kar raha. Indoor+outdoor dono unit hain, copper pipe bhi saath. 3rd floor, no lift, pickup ke liye 2 banda chahiye.', 2, 'broken'],
    ['IN-AC-001', 'Window AC 1 ton (Blue Star) working', 'Kaam kar raha hai but purana ho gaya, upgrade kiya inverter AC. Remote nahi hai.', 1, 'working'],
    ['IN-AC-001', '4 AC units — office shifting', 'Hitachi/Daikin mix, 4 pcs. Office band ho raha hai, bulk lena ho to bolo.', 4, 'minorFlaws'],
    ['IN-FRG-001', 'Godrej double door fridge 260L', 'Gas leak ho gaya, compressor chal raha hai. Wife ne naya le liya.', 1, 'broken'],
    ['IN-FRG-001', 'Whirlpool single door fridge, working', 'Door seal kharab, baki sab theek. Ground floor.', 1, 'minorFlaws'],
    ['IN-WM-001', 'IFB front load washing machine - motor jam', 'Drum nahi ghoomta. Service wale ne bola repair nahi banega.', 1, 'broken'],
    ['IN-WM-001', 'Semi automatic washing machine x3', 'Videocon/Whirlpool 3 piece, hostel ka saman.', 3, 'scrapOnly'],
    ['IN-MXG-001', 'Mixer grinder 20 pcs lot (shop closure)', 'Preethi, Bajaj, Butterfly mix. Kuch jar toote hain. Motor sab chal rahe.', 20, 'minorFlaws'],
    ['IN-MXG-001', 'Old Sujata mixer grinder x5', 'Motor burn ho gaya sab ka. Copper winding dekh lo.', 5, 'scrapOnly'],
    ['IN-INV-001', 'Exide inverter battery 150Ah x2 (dead)', 'Teen saal chali, ab backup nahi deti. Dono ka total weight approx 90kg. Acid band hai, leak nahi.', 90, 'scrapOnly'],
    ['IN-INV-001', 'Luminous tubular battery x4 — society genset room', 'Society ke inverter ki battery, replace hui hain. Approx 180kg total.', 180, 'scrapOnly'],
    ['IN-INV-001', 'Amaron car + inverter batteries mix', 'Garage se nikli purani batteries, 6 pcs.', 75, 'scrapOnly'],
    ['IN-UPS-001', 'APC UPS 1KVA x6 office clearance', 'Battery nahi hai, UPS body chal rahi thi. Invoice available.', 6, 'minorFlaws'],
    ['IN-CRT-001', 'Onida CRT TV 21 inch + BPL 29 inch', 'Dono purane, picture tube chalta tha. Free me nikalna hai almost.', 2, 'scrapOnly'],
    ['IN-STB-001', 'Tata Sky / Airtel DTH set-top boxes x40', 'Cable operator hu, customer se wapas aaye box. Remote nahi sab ke saath.', 40, 'working'],
    ['IN-WIFI-001', 'Jio Fiber/Airtel routers, ISP returns x25', 'Field se wapas aaye routers, adaptor missing in some.', 25, 'minorFlaws'],
    ['IN-IRN-001', 'Induction cooktops x8 + irons x10', 'Dukaan ka damaged stock, warranty claim ke baad aaya.', 18, 'broken'],
    ['MAT-CMP-001', 'Dell Latitude laptops x7 - office upgrade', 'i5 6th gen, 4GB, no HDD. 2 ka screen cracked. Sab ka charger nahi hai.', 7, 'minorFlaws'],
    ['MAT-CMP-001', 'HP ProBook 450 G3 x3', 'Motherboard dead, body theek.', 3, 'broken'],
    ['DEV-SMARTPHONE', 'Samsung J7 / Redmi Note 5 x12 (repair shop)', 'Screen fail aur motherboard dead phones ka lot. Battery sab ki puffed nahi.', 12, 'broken'],
    ['MAT-MOB-002', 'Nokia keypad phones x30 purane', 'Mela me bechne wale ka bacha stock, sab ka battery band.', 30, 'scrapOnly'],
    ['MAT-CE-001', 'LED monitors 19" x9 (cyber cafe)', 'Dell/HP/Samsung, 3 me line aa gayi hai screen pe.', 9, 'minorFlaws'],
    ['CU-BRIGHT-01', 'Copper wire - rewinding shop cuttings', 'Motor rewinding ke baad ka bacha tar. Saaf, enamel nahi. Approx 35 kg.', 35, 'working'],
    ['MAT-ELE-001', 'House wiring cable, rewiring waste', 'Flat renovate kiya, purana wiring nikala. PVC wala copper. ~60kg.', 60, 'scrapOnly'],
    ['PCB-GRADE-B', 'Motherboards & RAM sticks from repair shop', 'Nehru Place ke ek shop se. Desktop board 30 pcs, RAM 50 pcs approx.', 22, 'scrapOnly'],
    ['PCB-GRADE-A', 'Telecom base station cards (BTS)', 'Telecom tower decommission se, gold pin wale cards. Serious buyer only.', 15, 'working'],
    ['BATT-LION-01', 'Laptop battery packs + power banks', 'Mixed li-ion packs, ~12kg. Kuch sooj gaye hain, careful handling.', 12, 'broken'],
    ['MAT-PRN-001', 'HP LaserJet printers x4 (CA office)', 'Toner jam / drum issue. Ek working hai.', 4, 'minorFlaws'],
    ['MAT-NET-001', 'Cisco/D-Link switches + routers x14', 'Branch office closure, 24 port switches. Config reset ho chuka.', 14, 'working'],
    ['FE-SHRED-01', 'Computer cabinets / steel body scrap', 'Purane CPU cabinets, 25 piece, approx 150kg loha.', 150, 'scrapOnly'],
    ['PL-ABS-01', 'TV / monitor plastic casings', 'Dukaan me jama hua, ~80kg ABS plastic.', 80, 'scrapOnly'],
    ['MAT-OTH-001', 'Mixed e-waste gunny bags x6', 'Ghar saaf kiya — charger, wire, remote, speaker sab mix. Approx 40kg.', 40, 'scrapOnly'],
    ['MAT-BAT-002', 'Telecom tower VRLA batteries 48V bank', 'Airtel tower site ke 24 cells, replaced.', 240, 'scrapOnly'],
    ['AL-EXTR-01', 'Aluminium heat sinks + LED street light housings', 'Municipal tender ke LED light ka scrap. 70kg.', 70, 'working'],
  ];
  const STATUS_PLAN = ['AVAILABLE', 'AVAILABLE', 'AVAILABLE', 'AVAILABLE', 'AVAILABLE', 'AVAILABLE', 'UNDER_OFFER', 'UNDER_OFFER', 'UNDER_OFFER', 'TRANSACTION_PENDING', 'TRANSACTION_PENDING', 'COMPLETED', 'COMPLETED', 'COMPLETED', 'COMPLETED', 'CANCELLED', 'DRAFT'];
  const activeCollectors = collectors.filter((c) => c.accountStatus === 'ACTIVE');
  const verifiedRecyclers = recyclers.filter((r) => r.verificationStatus === 'VERIFIED');
  const listings = [], offers = [], txns = [], pays = [];
  let n = 1;
  const nearRecyclers = (city) => {
    const st = CITIES[city].state;
    const ranked = verifiedRecyclers.filter((r) => r.operatingLocations.includes(city) || r.address.state === st);
    return ranked.length ? ranked : verifiedRecyclers;
  };

  for (const [code, title, description, qty, condition] of T) {
    const mat = byCode[code]; if (!mat) { console.warn('  skip, missing material', code); continue; }
    const col_ = pick(activeCollectors);
    const status = pick(STATUS_PLAN);
    const l = loc(col_.address.city);
    const isUnit = mat.unit === 'UNIT';
    const DEFAULT_MULT = { brandNew: 1.25, working: 1.0, minorFlaws: 0.75, broken: 0.45, scrapOnly: 0.25 };
    const mult = (mat.conditionMultipliers || DEFAULT_MULT)[condition] ?? 1;
    const cityMult = MULT[l.city] || 1;
    const estimatedValue = Math.round(mat.basePricePerUnit * qty * mult * cityMult);
    const publishedAt = daysAgo(int(1, 45), 12);
    const L = stamp({
      _id: oid(), collectorId: col_._id.toString(), collectorName: col_.name, collectorEmail: col_.email, collectorPhone: col_.phone,
      title, categoryId: mat.categoryId, categoryName: mat.categoryName, materialId: mat._id.toString(), materialCode: mat.materialCode, materialName: mat.name,
      description, weight: isUnit ? Math.max(1, Math.round(qty * 3)) : qty, quantity: isUnit ? qty : 1, unit: mat.unit, condition, estimatedValue, photos: [],
      location: l, status, isDraft: status === 'DRAFT', publishedAt, offersCount: 0,
    }, publishedAt);
    listings.push(L);
    const units = isUnit ? qty : qty;
    const perUnit = (f) => Math.max(1, Math.round(mat.basePricePerUnit * mult * cityMult * f));
    const mkOffer = (r, f, st, whenDays) => {
      const ppu = perUnit(f);
      const created = daysAgo(whenDays, 10);
      const o = stamp({
        _id: oid(), listingId: L._id, recyclerId: r._id.toString(), recyclerName: r.contactPerson, recyclerCompany: r.companyName, recyclerLicense: r.licenseNumber,
        recyclerVerificationStatus: 'VERIFIED', offeredPricePerUnit: ppu, totalOfferedAmount: ppu * units,
        message: pick(['Pickup 2 din me kar denge, payment UPI se turant.', 'Rate negotiable hai, bulk me aur achha dunga.', 'Hamari van aa jayegi, weighing aapke saamne hogi.', 'Can collect tomorrow. GST invoice provided.', 'Cash/UPI jo bhi chahiye, same day pickup.']),
        validityDays: 7, expiresAt: new Date(created.getTime() + 7 * 864e5), proposedPickupDate: new Date(created.getTime() + int(2, 5) * 864e5), status: st,
      }, created);
      offers.push(o); L.offersCount++; return o;
    };
    const pool = [...nearRecyclers(l.city)].sort(() => rnd() - 0.5);

    if (['UNDER_OFFER'].includes(status) || (status === 'AVAILABLE' && rnd() < 0.5)) {
      pool.slice(0, int(1, 3)).forEach((r, i) => mkOffer(r, 0.9 + rnd() * 0.25, 'ACTIVE', int(0, 4)));
      if (L.offersCount === 0) L.status = 'AVAILABLE';
    }
    if (status === 'CANCELLED') { if (pool[0]) mkOffer(pool[0], 0.9, 'REJECTED', 8); }
    if (['TRANSACTION_PENDING', 'COMPLETED'].includes(status)) {
      const winner = pool[0]; const loser = pool[1];
      if (loser) mkOffer(loser, 0.85, 'REJECTED', 10);
      const acc = mkOffer(winner, 1.0 + rnd() * 0.15, 'ACCEPTED', 9);
      const tCreated = daysAgo(status === 'COMPLETED' ? int(2, 30) : int(0, 3), 8);
      const tid = oid();
      const tn = `ECO-TXN-${tCreated.getFullYear()}-S${String(n++).padStart(4, '0')}`;
      const completed = status === 'COMPLETED';
      const tStatus = completed ? 'COMPLETED' : pick(['HANDOVER_PENDING', 'HANDOVER_PENDING', 'HANDOVER_VERIFIED', 'PAYMENT_PENDING']);
      const t = stamp({
        _id: tid, transactionNumber: tn, transactionId: tn, listingId: L._id, offerId: acc._id,
        collectorId: L.collectorId, collectorName: L.collectorName, collectorPhone: L.collectorPhone,
        recyclerId: winner._id.toString(), recyclerName: winner.contactPerson, recyclerCompany: winner.companyName,
        materialName: mat.name, agreedAmount: acc.totalOfferedAmount, agreedWeightOrUnits: units, unit: mat.unit,
        status: tStatus, paymentStatus: completed ? 'PAID' : tStatus === 'PAYMENT_PENDING' ? 'INITIATED' : 'UNPAID',
        handoverStatus: completed ? 'VERIFIED' : tStatus === 'HANDOVER_VERIFIED' || tStatus === 'PAYMENT_PENDING' ? 'VERIFIED' : 'PENDING',
        verification: {
          qrCodeToken: hex(16), qrGeneratedAt: tCreated,
          ...(completed || tStatus !== 'HANDOVER_PENDING' ? {
            qrVerifiedAt: new Date(tCreated.getTime() + 36e5 * 26), collectorConfirmed: true, collectorConfirmedAt: new Date(tCreated.getTime() + 36e5 * 26),
            collectorGps: { lat: l.coordinates.lat, lng: l.coordinates.lng, accuracyMeters: int(5, 25), timestamp: new Date(tCreated.getTime() + 36e5 * 26) },
            recyclerConfirmed: true, recyclerConfirmedAt: new Date(tCreated.getTime() + 36e5 * 26 + 6e5),
            recyclerGps: { lat: l.coordinates.lat + 0.0004, lng: l.coordinates.lng - 0.0003, accuracyMeters: int(5, 30), timestamp: new Date(tCreated.getTime() + 36e5 * 26 + 6e5) },
            gpsDistanceMeters: int(8, 60),
            actualWeightMeasuredKg: +(isUnit ? L.weight : qty * (0.97 + rnd() * 0.06)).toFixed(1),
          } : {}),
          ...(completed ? { actualAmountPaid: acc.totalOfferedAmount, paymentMethod: 'UPI', paymentReferenceId: `${int(3, 4)}${digits(11)}`, completionNotes: 'Weighed on site, payment via UPI.' } : {}),
        },
        timeline: [
          { status: 'HANDOVER_PENDING', timestamp: tCreated, actor: L.collectorName, notes: 'Offer accepted, transaction initiated' },
          ...(tStatus !== 'HANDOVER_PENDING' ? [{ status: 'HANDOVER_VERIFIED', timestamp: new Date(tCreated.getTime() + 36e5 * 26), actor: winner.contactPerson, notes: 'QR scanned, GPS matched, weighed at pickup' }] : []),
          ...(completed ? [{ status: 'COMPLETED', timestamp: new Date(tCreated.getTime() + 36e5 * 27), actor: winner.contactPerson, notes: 'Payment settled via UPI' }] : []),
        ],
      }, tCreated);
      txns.push(t);
      if (completed || tStatus === 'PAYMENT_PENDING') {
        const gw = pick(['RAZORPAY', 'RAZORPAY', 'INTERNAL_ESCROW']);
        pays.push(stamp({
          _id: oid(), paymentReference: `PAY-S${String(n).padStart(5, '0')}-${hex(3).toUpperCase()}`, transactionId: tid, listingId: L._id,
          collectorId: L.collectorId, collectorName: L.collectorName, recyclerId: t.recyclerId, recyclerName: t.recyclerName,
          amount: t.agreedAmount, currency: 'INR', paymentMethod: pick(['UPI', 'UPI', 'BANK_TRANSFER']), paymentGatewayProvider: gw,
          ...(gw === 'RAZORPAY' ? { gatewayOrderId: `order_${hex(7)}`, gatewayPaymentId: completed ? `pay_${hex(7)}` : undefined } : {}),
          status: completed ? 'SUCCESS' : 'INITIATED', ...(completed ? { paidAt: new Date(tCreated.getTime() + 36e5 * 27) } : {}),
          auditHistory: [{ status: 'INITIATED', timestamp: new Date(tCreated.getTime() + 36e5 * 26), actor: 'SYSTEM', notes: 'Payment initiated' }, ...(completed ? [{ status: 'SUCCESS', timestamp: new Date(tCreated.getTime() + 36e5 * 27), actor: 'SYSTEM', notes: 'Settled' }] : [])],
        }, tCreated));
        Object.keys(pays[pays.length - 1]).forEach((k) => pays[pays.length - 1][k] === undefined && delete pays[pays.length - 1][k]);
        if (completed) col_.totalEarnings += t.agreedAmount;
      }
    }
  }
  await C.listings.insertMany(listings);
  if (offers.length) await C.offers.insertMany(offers);
  if (txns.length) await C.transactions.insertMany(txns);
  if (pays.length) await C.payments.insertMany(pays);
  for (const c of collectors) if (c.totalEarnings) await C.users.updateOne({ _id: c._id }, { $set: { totalEarnings: c.totalEarnings } });

  console.log(`  catalog: +${INDIA_MATERIALS.length} materials, ${rules.length} pricing rules`);
  console.log(`  marketplace: ${listings.length} listings, ${offers.length} offers, ${txns.length} transactions, ${pays.length} payments`);
  console.log(`\n  Login password for every seeded account: ${PASSWORD}`);
  console.log(`  admin:     ${admin.email}`);
  console.log(`  collector: ${collectors[0].email}`);
  console.log(`  recycler:  ${recyclers[0].email}  (${recyclers[0].companyName})`);
  return finish(conns, 'Seed complete.');
}

async function finish(conns, msg) {
  console.log(msg);
  await Promise.all(Object.values(conns).map((c) => c.close()));
}

main().then(() => process.exit(0)).catch((e) => { console.error('Seed failed:', e.message); process.exit(1); });
