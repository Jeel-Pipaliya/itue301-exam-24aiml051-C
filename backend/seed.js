require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const connectDB = require('./config/db');
const Hub = require('./models/Hub');
const Customer = require('./models/Customer');
const Parcel = require('./models/Parcel');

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
  {
    name: 'Gandhinagar Infocity Hub',
    city: 'Gandhinagar',
    pincode: '382007',
    isOperational: true,
  },
  {
    name: 'Bhavnagar Port Hub',
    city: 'Bhavnagar',
    pincode: '364001',
    isOperational: false,
  },
];

const usersData = [
  {
    name: 'Aarav Patel',
    email: 'customer@swiftparcel.in',
    passwordPlain: 'Customer@123',
    phone: '9876543210',
    role: 'customer',
  },
  {
    name: 'Priya Shah',
    email: 'priya.shah@swiftparcel.in',
    passwordPlain: 'Customer@123',
    phone: '9876543211',
    role: 'customer',
  },
  {
    name: 'Rohan Mehta',
    email: 'rohan.mehta@swiftparcel.in',
    passwordPlain: 'Customer@123',
    phone: '9876543212',
    role: 'customer',
  },
  {
    name: 'Meera Desai',
    email: 'agent@swiftparcel.in',
    passwordPlain: 'Agent@123',
    phone: '9876500001',
    role: 'agent',
  },
  {
    name: 'Karan Joshi',
    email: 'karan.agent@swiftparcel.in',
    passwordPlain: 'Agent@123',
    phone: '9876500003',
    role: 'agent',
  },
  {
    name: 'SwiftParcel Admin',
    email: 'admin@swiftparcel.in',
    passwordPlain: 'Admin@123',
    phone: '9876500002',
    role: 'admin',
  },
];

const calcCharge = (weightKg, serviceType) =>
  Math.round((50 + 20 * weightKg) * (serviceType === 'express' ? 1.5 : 1));

const seedDatabase = async () => {
  try {
    await connectDB();

    // 1. Upsert Hubs
    const hubMap = {};
    let createdHubs = 0;
    for (const h of hubsData) {
      let hub = await Hub.findOne({ pincode: h.pincode });
      if (!hub) {
        hub = await Hub.create(h);
        createdHubs++;
      }
      hubMap[h.city] = hub;
    }
    console.log(`Hubs ready (${Object.keys(hubMap).length} total, ${createdHubs} newly added).`);

    // 2. Upsert Customers, Agents, and Admin
    const userMap = {};
    let createdUsers = 0;
    for (const u of usersData) {
      let user = await Customer.findOne({ email: u.email });
      if (!user) {
        const passwordHash = await bcrypt.hash(u.passwordPlain, 10);
        user = await Customer.create({
          name: u.name,
          email: u.email,
          password: passwordHash,
          phone: u.phone,
          role: u.role,
        });
        createdUsers++;
      }
      userMap[u.email] = user;
    }
    console.log(`Users ready (${Object.keys(userMap).length} total, ${createdUsers} newly added).`);

    // 3. Seed sample parcels across all statuses and service types
    const dummyParcels = [
      {
        trackingId: 'SP-20261208-4821',
        customerEmail: 'customer@swiftparcel.in',
        originCity: 'Ahmedabad',
        destinationCity: 'Surat',
        weightKg: 2.0,
        serviceType: 'express',
        status: 'booked',
      },
      {
        trackingId: 'SP-20261208-3194',
        customerEmail: 'customer@swiftparcel.in',
        originCity: 'Surat',
        destinationCity: 'Vadodara',
        weightKg: 4.5,
        serviceType: 'standard',
        status: 'in-transit',
      },
      {
        trackingId: 'SP-20261207-7742',
        customerEmail: 'customer@swiftparcel.in',
        originCity: 'Ahmedabad',
        destinationCity: 'Rajkot',
        weightKg: 1.5,
        serviceType: 'express',
        status: 'out-for-delivery',
      },
      {
        trackingId: 'SP-20261206-1905',
        customerEmail: 'customer@swiftparcel.in',
        originCity: 'Rajkot',
        destinationCity: 'Bhavnagar',
        weightKg: 3.0,
        serviceType: 'standard',
        status: 'delivered',
      },
      {
        trackingId: 'SP-20261205-6610',
        customerEmail: 'customer@swiftparcel.in',
        originCity: 'Gandhinagar',
        destinationCity: 'Anand',
        weightKg: 1.2,
        serviceType: 'standard',
        status: 'cancelled',
      },
      {
        trackingId: 'SP-20261208-5502',
        customerEmail: 'priya.shah@swiftparcel.in',
        originCity: 'Ahmedabad',
        destinationCity: 'Jamnagar',
        weightKg: 6.0,
        serviceType: 'express',
        status: 'booked',
      },
      {
        trackingId: 'SP-20261208-8814',
        customerEmail: 'priya.shah@swiftparcel.in',
        originCity: 'Surat',
        destinationCity: 'Navsari',
        weightKg: 2.5,
        serviceType: 'standard',
        status: 'in-transit',
      },
      {
        trackingId: 'SP-20261207-9931',
        customerEmail: 'rohan.mehta@swiftparcel.in',
        originCity: 'Gandhinagar',
        destinationCity: 'Mehsana',
        weightKg: 8.0,
        serviceType: 'express',
        status: 'out-for-delivery',
      },
      {
        trackingId: 'SP-20261204-2278',
        customerEmail: 'rohan.mehta@swiftparcel.in',
        originCity: 'Rajkot',
        destinationCity: 'Junagadh',
        weightKg: 5.0,
        serviceType: 'standard',
        status: 'delivered',
      },
    ];

    let createdParcels = 0;
    for (const p of dummyParcels) {
      const exists = await Parcel.findOne({ trackingId: p.trackingId });
      if (!exists) {
        const customer = userMap[p.customerEmail];
        const hub = hubMap[p.originCity];
        if (customer && hub) {
          await Parcel.create({
            trackingId: p.trackingId,
            customerId: customer._id,
            originHubId: hub._id,
            destinationCity: p.destinationCity,
            weightKg: p.weightKg,
            serviceType: p.serviceType,
            charge: calcCharge(p.weightKg, p.serviceType),
            status: p.status,
          });
          createdParcels++;
        }
      }
    }
    console.log(`Parcels seeded (${createdParcels} newly added across all 5 statuses).`);

    await mongoose.connection.close();
    console.log('Seed complete.');
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err.message);
    process.exit(1);
  }
};

seedDatabase();
