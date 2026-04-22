const mongoose = require('mongoose');

const clientSchema = new mongoose.Schema({
  clientId: { type: String, required: true },
  enterpriseId: { type: String, required: true }, 
  pointsBalance: { type: Number, default: 0 }
}, { timestamps: true });


clientSchema.index({ clientId: 1, enterpriseId: 1 }, { unique: true });

module.exports = mongoose.model('Client', clientSchema);