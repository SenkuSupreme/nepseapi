# 🏛️ NEPSE API Gateway - Educational Project

> **⚠️ EDUCATIONAL PURPOSE ONLY**: This project is created for educational and research purposes to understand Nepal Stock Exchange API mechanisms. It should not be used for commercial trading or financial decisions.

A comprehensive Next.js implementation of the NEPSE (Nepal Stock Exchange) API gateway with authentication bypass, providing educational insights into financial API integration patterns.

## 🎯 Educational Objectives

- **API Integration Patterns**: Learn how to integrate with complex financial APIs
- **Authentication Bypass Techniques**: Understand token-based authentication mechanisms
- **Error Handling**: Implement robust error handling for financial data APIs
- **Rate Limiting**: Learn about API rate limiting and retry strategies
- **Data Transformation**: Practice transforming financial data for web applications

## ✨ Features

- 🔐 **Token-based Authentication Bypass** using WASM technology
- 🌐 **Complete API Proxy** for all NEPSE endpoints
- 🔒 **SSL Certificate Bypass** for development environments
- 📊 **Interactive Testing Interface** with real-time data visualization
- 🚀 **Automatic Payload Generation** for POST requests
- 📈 **Comprehensive Endpoint Coverage** organized by categories
- ⚡ **Real-time Error Handling** with detailed status reporting
- 🎨 **Modern UI/UX** built with Next.js and Tailwind CSS

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn package manager

### Installation

1. **Clone the repository**:

```bash
git clone <repository-url>
cd nepse-api-gateway
```

2. **Install dependencies**:

```bash
npm install
```

3. **Set up environment variables**:

```bash
cp .env.example .env.local
```

4. **Start the development server**:

```bash
npm run dev
```

5. **Open your browser**:
   - Main Interface: `http://localhost:3000`
   - API Documentation: `http://localhost:3000/info`

## 🔧 Configuration

### Environment Variables

Create `.env.local` with the following configuration:

```bash
# NEPSE API Configuration
NEPSE_BASE_URL=https://nepalstock.com.np
TOKEN_TTL_MS=300000          # Token cache duration (5 minutes)
REQUEST_TIMEOUT_MS=10000     # HTTP request timeout (10 seconds)
MAX_RETRIES=3                # Maximum retry attempts
RETRY_DELAY_MS=1000          # Base delay between retries (1 second)

# Development Settings
NODE_TLS_REJECT_UNAUTHORIZED=0  # Bypass SSL for development
```

### Advanced Configuration

Modify `lib/constants.ts` for advanced settings:

- **Authentication Settings**: Token TTL, retry policies
- **Request Configuration**: Timeouts, headers, user agents
- **Payload Generation**: Cryptographic constants for POST request authentication
- **Timezone Settings**: Nepal timezone offset calculations

## 📚 API Documentation

### Authentication Flow

The system implements a sophisticated authentication bypass:

1. **Token Generation**: Fetches authentication tokens from NEPSE
2. **Salt Processing**: Processes cryptographic salts for payload generation
3. **Payload ID Calculation**: Generates dynamic payload IDs based on date and salts
4. **Request Signing**: Signs requests with proper authorization headers

### Endpoint Categories

#### 📊 Market Data & Indices

- **NEPSE Subindices**: `/api/` - Main market indices
- **Securities Listing**: `/api/security?nonDelisted=true` - Active securities
- **Market Status**: `/api/nepse-data/market-open` - Real-time market status
- **Market Summary**: `/api/market-summary` - Overall statistics

#### 📈 Graph Data (POST Endpoints)

- **NEPSE Index**: `POST /api/graph/index/58` - Main index graph data
- **Sector Indices**: `POST /api/graph/index/{id}` - Sector-specific graphs
- **Banking**: `POST /api/graph/index/51`
- **Hydropower**: `POST /api/graph/index/54`
- **Insurance**: `POST /api/graph/index/65`

#### 💹 Trading Data

- **Today's Prices**: `POST /api/nepse-data/today-price` - Current stock prices
- **FloorSheet**: `POST /api/nepse-data/floorsheet` - Trading floor data
- **Market Depth**: `/api/nepse-data/marketdepth/{id}` - Order book data

#### 🏆 Performance Metrics

- **Top Gainers**: `/api/top-ten/top-gainer?all=true`
- **Top Losers**: `/api/top-ten/top-loser?all=true`
- **Top Volume**: `/api/top-ten/trade?all=true`
- **Top Turnover**: `/api/top-ten/turnover?all=true`

## 🛠️ Technical Architecture

### Core Components

```
src/
├── app/
│   ├── api/[...path]/route.ts    # Dynamic API proxy routes
│   ├── page.tsx                  # Main testing interface
│   └── info/page.tsx             # API documentation
├── lib/
│   ├── nepse.ts                  # Main NEPSE API client
│   ├── tokenParser.ts            # WASM token parser
│   └── constants.ts              # Configuration constants
├── components/
│   ├── ComprehensiveEndpoints.tsx # Organized endpoint testing
│   └── DynamicEndpointTester.tsx  # Dynamic parameter testing
└── public/
    └── css.wasm                  # WASM module for token parsing
```

### Authentication Mechanism

The system uses a multi-layered authentication approach:

1. **WASM Token Parser**: Processes authentication tokens using WebAssembly
2. **Salt-based Encryption**: Uses cryptographic salts for payload generation
3. **Dynamic ID Generation**: Calculates payload IDs based on date and market data
4. **Request Signing**: Signs all requests with proper authorization headers

### Error Handling

Comprehensive error handling includes:

- **Network Errors**: Automatic retry with exponential backoff
- **Authentication Errors**: Token refresh and re-authentication
- **Rate Limiting**: Intelligent request spacing
- **Data Validation**: JSON response validation and error reporting

## 🔍 Troubleshooting

### Common Issues

#### 401 Authentication Errors

```bash
# Symptoms: POST endpoints returning 401 errors
# Solutions:
1. Check if WASM file is properly loaded
2. Verify token generation is working
3. Ensure salts are properly initialized
4. Check payload ID calculation
```

#### FloorSheet Data Not Loading

```bash
# Symptoms: Empty or error responses from floorsheet endpoint
# Solutions:
1. Verify market is open (floorsheet only available during trading hours)
2. Check payload ID generation for floorsheet-specific logic
3. Ensure proper POST data structure
```

#### Graph Data 401 Errors

```bash
# Symptoms: All graph endpoints returning 401
# Solutions:
1. Check index-specific payload ID generation
2. Verify salt processing for graph endpoints
3. Ensure proper date-based calculations
```

### Debug Mode

Enable debug logging by setting:

```bash
NODE_ENV=development
DEBUG=nepse:*
```

## 📊 Testing

### Interactive Testing

The main interface provides comprehensive testing capabilities:

1. **Individual Endpoint Testing**: Test any endpoint with one click
2. **Bulk Testing**: Test multiple endpoints simultaneously
3. **Parameter Customization**: Modify request parameters dynamically
4. **Response Analysis**: View formatted JSON responses with syntax highlighting
5. **Error Reporting**: Detailed error messages with status codes

### Command Line Testing

Run the comprehensive test suite:

```bash
# Test all endpoints
npm run test

# Test specific categories
npm run test:market-data
npm run test:trading-data
npm run test:graph-data
```

### API Health Check

Monitor API health:

```bash
# Check basic connectivity
curl http://localhost:3000/api/nepse-data/market-open

# Test authentication
curl -X POST http://localhost:3000/api/nepse-data/today-price

# Verify graph endpoints
curl -X POST http://localhost:3000/api/graph/index/58
```

## 🚨 Important Disclaimers

### Educational Use Only

This project is designed for educational purposes to:

- Understand financial API integration patterns
- Learn about authentication bypass techniques
- Practice error handling in financial applications
- Explore data transformation and visualization

### Not for Production Use

**DO NOT USE THIS FOR:**

- Commercial trading applications
- Financial decision making
- Production financial services
- Real-time trading systems

### Legal Compliance

- Ensure compliance with local financial regulations
- Respect NEPSE's terms of service
- Use responsibly and ethically
- Do not overload NEPSE servers with excessive requests

### Data Accuracy

- Data is provided as-is for educational purposes
- No guarantee of data accuracy or completeness
- Always verify data from official NEPSE sources
- Do not rely on this data for financial decisions

## 🤝 Contributing

We welcome educational contributions:

1. **Bug Reports**: Report issues with detailed reproduction steps
2. **Feature Requests**: Suggest educational enhancements
3. **Documentation**: Improve documentation and examples
4. **Code Quality**: Submit clean, well-documented code

### Development Guidelines

- Follow TypeScript best practices
- Include comprehensive error handling
- Add proper documentation and comments
- Write tests for new features
- Maintain educational focus

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **NEPSE**: For providing the API infrastructure
- **Next.js Team**: For the excellent framework
- **Open Source Community**: For the tools and libraries used

---

**Remember**: This is an educational project. Always use official NEPSE channels for actual trading and financial decisions.
