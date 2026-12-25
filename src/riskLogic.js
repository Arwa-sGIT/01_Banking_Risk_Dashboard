// Shared risk logic for the Corporate Banking Risk Dashboard.
// Loaded as a plain script in the browser (window.RiskLogic) and
// required directly by the Node test suite. No build step needed.
(function (global) {
  'use strict';

  // Simplified rating-based risk weights, inspired by the Basel
  // standardised approach. Illustrative only: not a regulatory
  // capital calculation.
  function getRiskWeight(rating) {
    if (rating.startsWith('AAA') || rating.startsWith('AA')) return 0.20;
    if (rating.startsWith('A')) return 0.50;
    if (rating.startsWith('BBB')) return 0.75;
    if (rating.startsWith('BB') || rating.startsWith('B')) return 1.00;
    return 1.50; // C/D ratings
  }

  // Morning Watchlist: management by exception.
  // Rule A late payment, Rule B KYC gap, Rule C high-risk rating.
  function shouldFlag(loan) {
    return (
      loan.Days_Past_Due > 0 ||
      loan.KYC_Status !== 'Valid' ||
      loan.Credit_Rating.startsWith('C')
    );
  }

  function calculateKPIs(dataset) {
    var totalExposure = dataset.reduce(function (sum, c) {
      return sum + c.Outstanding_Balance;
    }, 0);
    var rwa = dataset.reduce(function (sum, c) {
      return sum + c.Outstanding_Balance * getRiskWeight(c.Credit_Rating);
    }, 0);
    var activeAlerts = dataset.filter(shouldFlag).length;
    return { totalExposure: totalExposure, rwa: rwa, activeAlerts: activeAlerts };
  }

  var api = {
    getRiskWeight: getRiskWeight,
    shouldFlag: shouldFlag,
    calculateKPIs: calculateKPIs,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  global.RiskLogic = api;
})(typeof window !== 'undefined' ? window : globalThis);
