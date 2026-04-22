# Popcard Loyalty Backend - Technical Assignment

## Architecture Overview
This system is architected for scalability and data integrity, reflecting a production-ready approach to loyalty point management.

- API Layer: Built with Express.js, featuring structured validation and JWT-based route protection.
- Business Logic: Core calculation logic is decoupled into a dedicated PointsService to support multiple merchant configurations including Linear, Category-based, and Tiered rewards.
- Asynchronous Processing: Utilizes BullMQ and Redis to handle point updates in the background, ensuring low latency for the client-facing API.
- Concurrency Management: Employs MongoDB atomic $inc operations to prevent race conditions during simultaneous point balance updates for the same client.

## Project Setup
1. Installation: Clone the repository and install dependencies:
   npm install

2. Environment Configuration: Create a .env file in the root directory with the following variables:
   REDIS_HOST=your_redis_host
   REDIS_PORT=your_redis_port
   REDIS_PASSWORD=your_redis_password

3. Execution: Start the application in development mode:
   npm run dev

Note: This project utilizes MongoDB Memory Server for testing purposes; a local MongoDB installation is not required.

## API Testing Reference
- Endpoint: POST http://localhost:3000/api/purchases
- Authentication: 
    - Type: Bearer Token
    - Token: popcard_dev_secret
- Sample Request Body:
  {
    "enterpriseId": "cat_shop",
    "clientId": "user_01",
    "amount": 100,
    "category": "electronics"
  }

## Seeded Test Data and Logic
The server automatically seeds the following merchants to demonstrate the three required calculation modes:

1. Linear Mode (linear_shop): Uses a standard fixed rate (1 MAD = 1 Point).
2. Category Mode (cat_shop): Specific rate for 'electronics' (0.5 points per MAD).
3. Tier Mode (tier_shop): Progressive rates based on spend:
    - 0 to 500 MAD: 0.1 rate
    - Above 500 MAD: 0.2 rate

## Error Handling
The API returns structured JSON error responses with specific codes to facilitate debugging and integration:
- VALIDATION_ERROR: Missing or malformed input fields.
- AUTH_REQUIRED / INVALID_TOKEN: Issues with the Bearer token.
- NOT_FOUND: Merchant does not exist in the system.
- INTERNAL_SERVER_ERROR: General server-side exceptions.