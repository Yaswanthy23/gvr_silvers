import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";
import { getAwsRegion, getDynamoEndpoint, getDynamoTableName } from "../env";

let cachedDocClient: DynamoDBDocumentClient | null = null;

/**
 * Returns a singleton AWS SDK v3 DynamoDBDocumentClient.
 * Credentials are automatically resolved from the Amplify SSR compute IAM role
 * (or standard AWS SDK chain during local development).
 */
export function getDynamoDocClient(): DynamoDBDocumentClient {
  if (cachedDocClient) return cachedDocClient;

  const endpoint = getDynamoEndpoint();
  const baseClient = new DynamoDBClient({
    region: getAwsRegion(),
    maxAttempts: 2,
    ...(endpoint ? { endpoint } : {}),
  });

  cachedDocClient = DynamoDBDocumentClient.from(baseClient, {
    marshallOptions: {
      removeUndefinedValues: true,
      convertEmptyValues: false,
    },
    unmarshallOptions: {
      wrapNumbers: false,
    },
  });

  return cachedDocClient;
}

export function getTableName(): string {
  return getDynamoTableName();
}

/**
 * Allows injecting a mock DynamoDBDocumentClient during automated tests.
 */
export function __setDynamoDocClientForTest(client: DynamoDBDocumentClient | null): void {
  cachedDocClient = client;
}

