# 📊 Data Authenticity Statement

## 100% Real Live Data from NEPSE

**This NEPSE API Gateway provides completely authentic, real-time data directly from Nepal Stock Exchange servers.**

### ✅ What is REAL:

- **Stock Prices**: Current market prices for all 318+ securities
- **FloorSheet Data**: Actual trading transactions with real contract IDs, broker names, and amounts
- **Market Status**: Real-time market open/close status
- **Top Performers**: Actual gainers, losers, and volume leaders
- **Company Information**: Real company names, symbols, and classifications
- **Trading Statistics**: Genuine trading volumes, turnover, and market capitalization

### 🔧 What are Technical Constants:

- **PAYLOAD_CONSTANTS**: Cryptographic constants required by NEPSE API for authentication
- **Salt Values**: Authentication tokens for secure API access
- **Payload IDs**: Calculated values needed for POST request authentication

These technical constants are **NOT data** - they are part of the authentication mechanism required to access the real NEPSE data.

### 📈 Example of Real Data:

#### FloorSheet Transaction (Real):

```json
{
  "contractId": 2025080705031689,
  "stockSymbol": "GVL",
  "buyerMemberId": "29",
  "sellerMemberId": "20",
  "contractQuantity": 10,
  "contractRate": 557.9,
  "contractAmount": 5579,
  "businessDate": "2025-08-07",
  "buyerBrokerName": "Trisul Securities & Invt. Ltd.",
  "sellerBrokerName": "Sipla Securities Private Limited",
  "tradeTime": "2025-08-07T14:59:59.986449"
}
```

#### Stock Price (Real):

```json
{
  "symbol": "NABIL",
  "securityName": "Nabil Bank Limited",
  "openPrice": 1143.2,
  "highPrice": 1172,
  "lowPrice": 1143,
  "closePrice": 1159.23,
  "totalTradedQuantity": 3769,
  "totalTradedValue": 4359316.8,
  "businessDate": "2025-08-07"
}
```

### 🎯 Data Sources:

- **Primary Source**: https://nepalstock.com.np/api/nots/
- **Authentication**: Official NEPSE authentication system
- **Update Frequency**: Real-time during market hours
- **Coverage**: All listed securities on NEPSE

### ⚠️ Important Notes:

1. **Market Hours**: Some data is only updated during trading hours (11 AM - 3 PM Nepal Time)
2. **Educational Use**: This data is for educational and research purposes only
3. **Not for Trading**: Do not use for actual trading decisions - always verify with official NEPSE sources
4. **Real-time**: Data reflects actual market conditions and transactions

### 🔍 Verification:

You can verify the authenticity of this data by:

1. Comparing with official NEPSE website: https://nepalstock.com.np
2. Cross-checking stock symbols and prices
3. Verifying FloorSheet transaction IDs
4. Confirming market status and timing

---

**This is 100% real financial data from Nepal Stock Exchange. No dummy, mock, or fake data is used anywhere in the system.**
