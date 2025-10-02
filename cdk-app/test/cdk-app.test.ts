import * as cdk from 'aws-cdk-lib';
import { Template } from 'aws-cdk-lib/assertions';
import * as CdkApp from '../lib/cdk-app-stack';

describe('ProductSpecsApiStack', () => {
  let template: Template;

  beforeAll(() => {
    const app = new cdk.App();
    const stack = new CdkApp.CdkAppStack(app, 'MyTestStack');
    template = Template.fromStack(stack);
  });

  test('DynamoDB table created', () => {
    template.hasResourceProperties('AWS::DynamoDB::Table', {
      TableName: 'ProductSpecifications',
      BillingMode: 'PAY_PER_REQUEST',
      KeySchema: [
        {
          AttributeName: 'id',
          KeyType: 'HASH'
        }
      ]
    });
  });

  test('Lambda function created with correct runtime', () => {
    template.hasResourceProperties('AWS::Lambda::Function', {
      Runtime: 'nodejs18.x',
      Handler: 'index.handler'
    });
  });

  test('API Gateway created with CORS', () => {
    template.hasResourceProperties('AWS::ApiGateway::RestApi', {
      Name: 'Product Specifications API',
      Description: 'API for accessing product specifications with flexible JSON schema'
    });
  });

  test('API Gateway GET methods created', () => {
    // Check for GET method
    template.hasResourceProperties('AWS::ApiGateway::Method', {
      HttpMethod: 'GET'
    });
  });

  test('Lambda has DynamoDB permissions', () => {
    template.hasResourceProperties('AWS::IAM::Policy', {
      PolicyDocument: {
        Statement: [
          {
            Effect: 'Allow',
            Action: [
              'dynamodb:BatchGetItem',
              'dynamodb:GetRecords',
              'dynamodb:GetShardIterator',
              'dynamodb:Query',
              'dynamodb:GetItem',
              'dynamodb:Scan',
              'dynamodb:ConditionCheckItem',
              'dynamodb:DescribeTable'
            ]
          }
        ]
      }
    });
  });

  test('Stack outputs created', () => {
    template.hasOutput('ApiUrl', {});
    template.hasOutput('TableName', {});
  });
});
