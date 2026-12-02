
function analyseCRT(candles) {

  if (!Array.isArray(candles) || candles.length < 3) {
    return {
      signal: "WAIT",
      reason: "At least three candles are required."
    };
  }

  const previous = candles[candles.length - 2];
  const current = candles[candles.length - 1];

  // Liquidity sweep above previous range
  const sweptHigh =
    current.high > previous.high &&
    current.close < previous.high;

  // Liquidity sweep below previous range
  const sweptLow =
    current.low < previous.low &&
    current.close > previous.low;

  if (sweptHigh) {
    return {
      signal: "POTENTIAL SELL",
      reason: "Price swept the previous high and closed back inside."
    };
  }

  if (sweptLow) {
    return {
      signal: "POTENTIAL BUY",
      reason: "Price swept the previous low and closed back inside."
    };
  }

  return {
    signal: "WAIT",
    reason: "No CRT sweep-and-reclaim setup detected."
  };
}

module.exports = { analyseCRT };
