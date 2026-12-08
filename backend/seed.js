require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const connectDB = require('./config/db');
const Hub = require('./models/Hub');
const Customer = require('./models/Customer');

const hubsData = [
  {
    name: 'Ahmedabad Central Hub',
    city: 'Ahmedabad',
    pincode: '380001',
    isOperational: true,
  },
  {
    name: 'Surat Express Hub',
    city: 'Surat',
    pincode: '395003',
    isOperational: true,
  },
  {
    name: 'Vadodara Maintenance Hub',
    city: 'Vadodara',
    pincode: '390001',
    isOperational: false,
  },
  {
    name: 'Rajkot West Hub',
    city: 'Rajkot',
    pincode: '360001',
    isOperational: true,
  },
];

const seedDatabase = async () => {
  try {
    await connectDB();

    const existingHubCount = await Hub.countDocuments();
    if (existingHubCount === 0) {
      const insertedHubs = await Hub.insertMany(hubsData);
      console.log(`Seeded ${insertedHubs.length} hubs (including 1 non-operational hub).`);
    } else {
      console.log(`Hubs already present (${existingHubCount}); skipping hub re-seed.`);
    }

    const existingCustomer = await Customer.findOne({ email: 'customer@swiftparcel.in' });
    if (!existingCustomer) {
      const passwordHash = await bcrypt.hash('Customer@123', 10);
      await Customer.create({
        name: 'Jeel Customer',
        email: 'customer@swiftparcel.in',
        password: passwordHash,
        phone: '9876543210',
        role: 'customer',
      });
      console.log('Seeded demo customer: customer@swiftparcel.in / Customer@123');
    }

    const existingAgent = await Customer.findOne({ email: 'agent@swiftparcel.in' });
    if (!existingAgent) {
      const passwordHash = await bcrypt.hash('Agent@123', 10);
      await Customer.create({
        name: 'SwiftParcel Agent',
        email: 'agent@swiftparcel.in',
        password: passwordHash,
        phone: '9876500001',
        role: 'agent',
      });
      console.log('Seeded demo agent: agent@swiftparcel.in / Agent@123');
    }

    const existingAdmin = await Customer.findOne({ email: 'admin@swiftparcel.in' });
    if (!existingAdmin) {
      const passwordHash = await bcrypt.hash('Admin@123', 10);
      await Customer.create({
        name: 'SwiftParcel Admin',
        email: 'admin@swiftparcel.in',
        password: passwordHash,
        phone: '9876500002',
        role: 'admin',
      });
      console.log('Seeded demo admin: admin@swiftparcel.in / Admin@123');
    }

    await mongoose.connection.close();
    console.log('Seed complete.');
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err.message);
    process.exit(1);
  }
};

seedDatabase();
