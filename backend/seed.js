require('dotenv').config({ quiet: true });
const mongoose = require('mongoose');
const { Hub } = require('./models');

const hubs = [
  { name: 'Anand Hub', city: 'Anand', pincode: '388001', isOperational: true },
  { name: 'Vadodara Hub', city: 'Vadodara', pincode: '390001', isOperational: true },
  { name: 'Surat Hub', city: 'Surat', pincode: '395003', isOperational: false }
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 });
    for (const data of hubs) {
      const existing = await Hub.findOne({ name: data.name, pincode: data.pincode });
      if (!existing) await Hub.create(data);
    }
    console.log('Anand, Vadodara and Surat hubs are ready.');
  } catch (error) {
    console.error('Could not seed hubs:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();
