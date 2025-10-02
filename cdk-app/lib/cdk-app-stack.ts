import * as cdk from 'aws-cdk-lib';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import { Construct } from 'constructs';

export class CdkAppStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // Reference existing DynamoDB table
    const productsTable = dynamodb.Table.fromTableName(this, 'ProductsTable', 'ProductSpecifications');

    // Lambda function for API operations
    const productApiFunction = new lambda.Function(this, 'ProductApiFunction', {
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: 'index.handler',
      code: lambda.Code.fromInline(`
const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, GetCommand, ScanCommand } = require('@aws-sdk/lib-dynamodb');

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

exports.handler = async (event) => {
  console.log('Event:', JSON.stringify(event, null, 2));
  
  const headers = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, OPTIONS'
  };

  try {
    const { httpMethod, pathParameters } = event;
    
    if (httpMethod === 'OPTIONS') {
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ message: 'CORS preflight' })
      };
    }

    if (httpMethod === 'GET') {
      if (pathParameters && pathParameters.id) {
        // Get specific product by ID
        const command = new GetCommand({
          TableName: process.env.TABLE_NAME,
          Key: { id: pathParameters.id }
        });
        
        const result = await docClient.send(command);
        
        if (!result.Item) {
          return {
            statusCode: 404,
            headers,
            body: JSON.stringify({ error: 'Product not found' })
          };
        }
        
        return {
          statusCode: 200,
          headers,
          body: JSON.stringify(result.Item)
        };
      } else {
        // Get all products
        const command = new ScanCommand({
          TableName: process.env.TABLE_NAME
        });
        
        const result = await docClient.send(command);
        
        return {
          statusCode: 200,
          headers,
          body: JSON.stringify(result.Items || [])
        };
      }
    }
    
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: 'Method not allowed' })
    };
  } catch (error) {
    console.error('Error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Internal server error' })
    };
  }
};
      `),
      environment: {
        TABLE_NAME: productsTable.tableName,
      },
      timeout: cdk.Duration.seconds(30),
    });

    // Grant Lambda permissions to access DynamoDB
    productsTable.grantReadData(productApiFunction);

    // API Gateway
    const api = new apigateway.RestApi(this, 'ProductSpecsApi', {
      restApiName: 'Product Specifications API',
      description: 'API for accessing product specifications with flexible JSON schema',
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: apigateway.Cors.ALL_METHODS,
        allowHeaders: ['Content-Type', 'Authorization'],
      },
    });

    // API Gateway integration
    const lambdaIntegration = new apigateway.LambdaIntegration(productApiFunction);

    // /products endpoint
    const productsResource = api.root.addResource('products');
    productsResource.addMethod('GET', lambdaIntegration);

    // /products/{id} endpoint
    const productByIdResource = productsResource.addResource('{id}');
    productByIdResource.addMethod('GET', lambdaIntegration);

    // Outputs
    new cdk.CfnOutput(this, 'ApiUrl', {
      value: api.url,
      description: 'Product Specifications API URL',
    });

    new cdk.CfnOutput(this, 'TableName', {
      value: productsTable.tableName,
      description: 'DynamoDB table name',
    });
  }
}
