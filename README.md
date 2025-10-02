# Product Specifications API

A serverless REST API for accessing product specifications with flexible JSON schema, built using AWS CDK, Lambda, DynamoDB, and API Gateway.

## Architecture

The API follows a serverless architecture pattern:

- **Amazon DynamoDB**: NoSQL database for storing product specifications with flexible JSON attributes
- **AWS Lambda**: Serverless compute for API logic and data processing
- **Amazon API Gateway**: REST API endpoint management with built-in security and throttling
- **AWS CDK**: Infrastructure as Code for deployment and management

![Architecture Diagram](generated-diagrams/product-specs-api-architecture.png)

## API Endpoints

### GET /products
Retrieve all products from the database.

**Response**: Array of product objects

**Example**:
```bash
curl https://qfeay9ecsi.execute-api.us-east-1.amazonaws.com/prod/products
```

### GET /products/{id}
Retrieve a specific product by ID.

**Parameters**: 
- `id` (path parameter): Product ID

**Response**: Single product object or 404 error

**Example**:
```bash
curl https://qfeay9ecsi.execute-api.us-east-1.amazonaws.com/prod/products/prod-001
```

## Product Schema

Products support a flexible JSON schema with the following core fields:

```json
{
  "id": "string (required)",
  "name": "string (required)",
  "category": "string (required)",
  "brand": "string (required)",
  "description": "string (optional)",
  "price": "number (optional)",
  "specifications": {
    // Flexible attributes based on product type
    "color": "string",
    "size": "string",
    "weight": "number",
    "dimensions": "object",
    // ... any additional attributes
  },
  "createdAt": "timestamp",
  "updatedAt": "timestamp"
}
```

## Sample Data

The API includes sample data for testing:

1. **MacBook Pro 16-inch** (Electronics)
2. **Levi's 501 Original Jeans** (Clothing)
3. **The Great Gatsby** (Books)
4. **Sony WH-1000XM5 Headphones** (Electronics)

## Deployment

### Prerequisites
- AWS CLI configured
- Node.js 18+ installed
- AWS CDK CLI installed

### Deploy the Stack

```bash
cd cdk-app
npm install
npm run build
npx cdk deploy --require-approval never
```

### Populate Sample Data

```bash
node scripts/populate-sample-data.js ProductSpecifications
```

## Testing

Run the unit tests:

```bash
cd cdk-app
npm test
```

## Project Structure

```
product-specs-api-01102025-2228/
├── specs/
│   ├── requirements.md          # User stories and acceptance criteria
│   ├── design.md               # Technical architecture and design
│   └── tasks.md                # Implementation plan and tasks
├── cdk-app/
│   ├── lib/
│   │   └── cdk-app-stack.ts    # CDK stack definition
│   ├── scripts/
│   │   └── populate-sample-data.js  # Sample data population script
│   └── test/
│       └── cdk-app.test.ts     # Unit tests
├── generated-diagrams/
│   └── product-specs-api-architecture.png  # Architecture diagram
└── README.md
```

## Features

- **Flexible Schema**: Support for varying product attributes using JSON
- **Serverless**: Automatic scaling and cost-effective pay-per-use model
- **CORS Enabled**: Ready for web application integration
- **Error Handling**: Proper HTTP status codes and error messages
- **Testing**: Comprehensive unit tests for infrastructure
- **Documentation**: Complete specifications and architecture diagrams

## API URL

The deployed API is available at:
https://qfeay9ecsi.execute-api.us-east-1.amazonaws.com/prod/

## Clean Up

To remove all resources:

```bash
cd cdk-app
npx cdk destroy
```
