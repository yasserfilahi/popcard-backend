const { Worker } = require('bullmq');
const Client = require('../models/Client');

const connection = {
  host: process.env.REDIS_HOST,
  port: parseInt(process.env.REDIS_PORT),
  password: process.env.REDIS_PASSWORD,
  maxRetriesPerRequest: null
};

const worker = new Worker('points-queue', async (job) => {
  const { enterpriseId, clientId, points } = job.data;

  try {
    console.log(`[WORKER] Processing: ${points} points for ${clientId} at ${enterpriseId}`);

    // Atomic update using $inc to handle concurrency
    const updatedClient = await Client.findOneAndUpdate(
      { clientId, enterpriseId }, 
      { $inc: { pointsBalance: points } },
      { 
        upsert: true, 
        returnDocument: 'after',
        setDefaultsOnInsert: true 
      }
    );

    console.log(`[WORKER] Success. New Balance: ${updatedClient.pointsBalance}`);
    console.log(`Notification would be sent to client: ${clientId}`);

  } catch (err) {
    console.error(`[WORKER ERROR] Job ${job.id} failed:`, err.message);
    throw err;
  }
}, { connection });

worker.on('failed', (job, err) => {
  console.error(`[WORKER FINAL FAILURE] Job ${job?.id} failed after all retries: ${err.message}`);
});

console.log('Points worker initialized and watching queue');

module.exports = worker;