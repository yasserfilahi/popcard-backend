const mongoose = require('mongoose');

const enterpriseSchema = new mongoose.Schema({
  enterpriseId: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  loyaltyConfig: {
    mode: { 
      type: String, 
      enum: ['linear', 'category-based', 'tier-based'], 
      required: true 
    },
    // Used for 'linear'
    linearRate: { type: Number, default: 0.1 }, 
    // Used for 'category-based' 
    categoryRates: { type: Map, of: Number }, 
    // Used for 'tier-based'
    tiers: [{
      minAmount: Number,
      rate: Number
    }]
  }
});

module.exports = mongoose.model('Enterprise', enterpriseSchema);