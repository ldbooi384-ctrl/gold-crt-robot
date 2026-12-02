
class BrokerAdapter {

  async connect(credentials) {
    throw new Error(
      "Broker authentication has not been implemented."
    );
  }

  async getAccount() {
    throw new Error(
      "Account information unavailable."
    );
  }

  async getCandles(symbol, timeframe, limit) {
    throw new Error(
      "Market data integration required."
    );
  }

  async placeOrder(order) {
    throw new Error(
      "Order execution is disabled."
    );
  }

  async closePosition(positionId) {
    throw new Error(
      "Position management is disabled."
    );
  }
}

module.exports = { BrokerAdapter };
