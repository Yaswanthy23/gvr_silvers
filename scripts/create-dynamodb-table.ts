import {
  CreateTableCommand,
  DescribeTableCommand,
  DynamoDBClient,
} from "@aws-sdk/client-dynamodb";
import { getAwsRegion, getDynamoEndpoint, getDynamoTableName } from "../src/lib/env";

async function main() {
  const tableName = getDynamoTableName();
  const region = getAwsRegion();
  const endpoint = getDynamoEndpoint();

  const client = new DynamoDBClient({
    region,
    ...(endpoint ? { endpoint } : {}),
  });

  try {
    await client.send(new DescribeTableCommand({ TableName: tableName }));
    console.log(`Table "${tableName}" already exists in ${region}.`);
    return;
  } catch (err: unknown) {
    const name = (err as { name?: string })?.name;
    if (name !== "ResourceNotFoundException") {
      throw err;
    }
  }

  console.log(`Creating single-table DynamoDB "${tableName}" (On-Demand) in ${region}...`);
  await client.send(
    new CreateTableCommand({
      TableName: tableName,
      BillingMode: "PAY_PER_REQUEST",
      AttributeDefinitions: [
        { AttributeName: "PK", AttributeType: "S" },
        { AttributeName: "SK", AttributeType: "S" },
        { AttributeName: "GSI1PK", AttributeType: "S" },
        { AttributeName: "GSI1SK", AttributeType: "S" },
        { AttributeName: "GSI2PK", AttributeType: "S" },
        { AttributeName: "GSI2SK", AttributeType: "S" },
      ],
      KeySchema: [
        { AttributeName: "PK", KeyType: "HASH" },
        { AttributeName: "SK", KeyType: "RANGE" },
      ],
      GlobalSecondaryIndexes: [
        {
          IndexName: "GSI1",
          KeySchema: [
            { AttributeName: "GSI1PK", KeyType: "HASH" },
            { AttributeName: "GSI1SK", KeyType: "RANGE" },
          ],
          Projection: { ProjectionType: "ALL" },
        },
        {
          IndexName: "GSI2",
          KeySchema: [
            { AttributeName: "GSI2PK", KeyType: "HASH" },
            { AttributeName: "GSI2SK", KeyType: "RANGE" },
          ],
          Projection: { ProjectionType: "ALL" },
        },
      ],
      Tags: [
        { Key: "Application", Value: "GVR-Gold-And-Silver" },
        { Key: "ManagedBy", Value: "setup-script" },
      ],
    })
  );

  console.log(`Successfully initiated creation of "${tableName}" with GSI1 and GSI2.`);
}

main().catch((err) => {
  console.error("Failed to create DynamoDB table:", err);
  process.exit(1);
});

