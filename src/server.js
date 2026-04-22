require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const apiRoutes = require('./routes/api');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());

// Routes
app.use('/api', apiRoutes);

async function startServer() {
  try {
    console.log('Initializing Popcard Backend...');

    // Setup In-Memory MongoDB
    const mongoServer = await MongoMemoryServer.create();
    const mongoUri = mongoServer.getUri();
    await mongoose.connect(mongoUri, { dbName: 'popcard' });
    console.log('MongoDB connected (In-Memory)');

    //  Load Models
    const Enterprise = require('./models/Enterprise');

    await Enterprise.deleteMany({});

    await Enterprise.create([
      {
        enterpriseId: 'linear_shop',
        name: 'Standard Linear Store',
        loyaltyConfig: { 
          mode: 'linear', 
          linearRate: 1 
        }
      },
      {
        enterpriseId: 'cat_shop',
        name: 'Tech Category Store',
        loyaltyConfig: { 
          mode: 'category-based', 
          linearRate: 0.1, 
          categoryRates: { 'electronics': 0.5 } 
        }
      },
      {
        enterpriseId: 'tier_shop',
        name: 'VIP Tier Store',
        loyaltyConfig: { 
          mode: 'tier-based', 
          linearRate: 0.1,
          tiers: [
            { minAmount: 0, rate: 0.1 },   
            { minAmount: 500, rate: 0.2 }  
          ] 
        }
      }
    ]);
    console.log('Database Seeded: linear_shop, cat_shop, tier_shop');

    // BullMQ Worker
    require('./jobs/pointsWorker');
    console.log('Background Worker started');


    app.listen(PORT, () => {
      console.log('-------------------------------------------');
      console.log(`SERVER RUNNING ON: http://localhost:${PORT}`);
      console.log('-------------------------------------------');
    });

  } catch (error) {
    console.error('Critical Startup Error:', error);
    process.exit(1);
  }
}

startServer();