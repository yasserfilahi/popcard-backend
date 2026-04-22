const { Queue } = require('bullmq');
const Enterprise = require('../models/Enterprise');
const PointsService = require('../services/PointsService');

const connection = {
  host: process.env.REDIS_HOST,
  port: parseInt(process.env.REDIS_PORT),
  password: process.env.REDIS_PASSWORD,
  maxRetriesPerRequest: null
};

const pointsQueue = new Queue('points-queue', { connection });

/**
 * POST /api/purchases
 * Handles purchase input, calculates points, and queues the attribution job.
 */
exports.processPurchase = async (req, res) => {
  try {
    const { enterpriseId, clientId, amount, category } = req.body;

    // Input validation
    if (!enterpriseId || !clientId) {
      return res.status(400).json({ 
        error: "Missing required identification fields",
        code: "VALIDATION_ERROR" 
      });
    }

    if (typeof amount !== 'number' || amount <= 0) {
      return res.status(400).json({ 
        error: "Amount must be a positive number",
        code: "INVALID_AMOUNT" 
      });
    }

    // Retrieve enterprise configuration
    const ent = await Enterprise.findOne({ enterpriseId });
    if (!ent) {
      return res.status(404).json({ 
        error: "Merchant not found",
        code: "NOT_FOUND" 
      });
    }

    // Points calculation logic
    const points = PointsService.calculate(amount, ent.loyaltyConfig, category);

    // Queue job for asynchronous processing
    await pointsQueue.add('add-pts', 
      { enterpriseId, clientId, points }, 
      { 
        attempts: 3, 
        backoff: { type: 'exponential', delay: 1000 },
        removeOnComplete: true 
      }
    );

    res.status(200).json({ 
      pointsAwarded: points, 
      message: 'Purchase received successfully. Loyalty points are being processed.',
      data: {
        client: clientId,
        merchant: ent.name
      }
    });

  } catch (e) {
    console.error('[Controller Error]:', e);
    res.status(500).json({ 
      error: "An internal processing error occurred",
      code: "INTERNAL_SERVER_ERROR" 
    });
  }
};