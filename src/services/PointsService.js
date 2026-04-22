class PointsService {
  static calculate(amount, config, category) {
    const { mode, linearRate = 0.1, categoryRates, tiers } = config;

    switch (mode) {
      case 'linear':
        return Math.floor(amount * linearRate);

      case 'category-based':
        
        const catRate = (categoryRates && categoryRates.get(category?.toLowerCase())) || linearRate;
        return Math.floor(amount * catRate);

      case 'tier-based':
        
        if (!tiers || tiers.length === 0) return Math.floor(amount * linearRate);
        const applicableTier = [...tiers]
          .sort((a, b) => b.minAmount - a.minAmount)
          .find(t => amount >= t.minAmount);
        
        const tierRate = applicableTier ? applicableTier.rate : linearRate;
        return Math.floor(amount * tierRate);

      default:
        throw new Error(`Unsupported mode: ${mode}`);
    }
  }
}
module.exports = PointsService;