/* ==========================================================================
   Ember & Oak — seed.js
   Run once after Firebase setup to populate sample menu items:
     npm run seed
   ========================================================================== */

require('dotenv').config();
const { admin, db } = require('./lib/firebase');

const items = [
  { name: 'Charred Shishito Peppers', category: 'Starters', price: 11, description: 'Blistered over live fire, lime, flaky salt.', featured: false },
  { name: 'Wood-Fired Oysters', category: 'Starters', price: 18, description: 'Half dozen, brown butter, chives.', featured: true },
  { name: 'Smoked Beet Salad', category: 'Starters', price: 13, description: 'Whipped goat cheese, hazelnut, citrus.', featured: false },

  { name: 'Wood-Fired Ribeye', category: 'Mains', price: 42, description: '18oz, dry-aged, charred citrus, herb oil.', featured: true },
  { name: 'Whole Roasted Branzino', category: 'Mains', price: 34, description: 'Fennel, calabrian chili, lemon.', featured: true },
  { name: 'Hearth Roasted Chicken', category: 'Mains', price: 27, description: 'Half bird, pan jus, market vegetables.', featured: false },
  { name: 'Charred Cauliflower Steak', category: 'Mains', price: 22, description: 'Romesco, pine nuts, herbs — vegetarian.', featured: false },

  { name: 'Embered Carrots', category: 'Sides', price: 9, description: 'Whipped feta, honey, dukkah.', featured: true },
  { name: 'Cast-Iron Potatoes', category: 'Sides', price: 8, description: 'Rosemary, garlic confit, parmesan.', featured: false },
  { name: 'Grilled Bread & Butter', category: 'Sides', price: 6, description: 'Cultured butter, smoked salt.', featured: false },

  { name: 'Basque Cheesecake', category: 'Desserts', price: 12, description: 'Burnt top, seasonal compote.', featured: false },
  { name: 'Dark Chocolate Torte', category: 'Desserts', price: 12, description: 'Espresso cream, sea salt.', featured: false }
];

(async () => {
  const batch = db.batch();
  items.forEach(item => {
    const ref = db.collection('menu').doc();
    batch.set(ref, { ...item, createdAt: admin.firestore.FieldValue.serverTimestamp() });
  });
  await batch.commit();
  console.log(`✅ Seeded ${items.length} menu items.`);
  process.exit(0);
})();
