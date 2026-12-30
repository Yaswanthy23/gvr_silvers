/**
 * Centralized server-side environment configuration.
 * NEVER import secrets from this module inside Client Components.
 */
export function getAwsRegion(): string {
  return process.env.AWS_REGION || process.env.APP_REGION || "ap-south-1";
}

export function getDynamoTableName(): string {
  return process.env.DYNAMODB_TABLE_NAME || "gvr-catalogue";
}

export function getDynamoEndpoint(): string | undefined {
  return process.env.DYNAMODB_ENDPOINT || undefined;
}

export function getS3BucketName(): string {
  const bucket = process.env.S3_BUCKET_NAME;
  if (!bucket) {
    throw new Error("S3_BUCKET_NAME environment variable is not configured.");
  }
  return bucket;
}

export function getPublicMediaBaseUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_MEDIA_BASE_URL?.trim();
  if (explicit) {
    return explicit.replace(/\/+$/, "");
  }
  const bucket = process.env.S3_BUCKET_NAME;
  if (bucket) {
    return `https://${bucket}.s3.${getAwsRegion()}.amazonaws.com`;
  }
  return "";
}

export function getSiteUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "") ||
    "http://localhost:3000"
  );
}

export function getAdminAuthConfig(): {
  email: string;
  passwordHash: string;
  secret: string;
} {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const passwordHash = process.env.ADMIN_PASSWORD_HASH?.trim();
  const secret = process.env.AUTH_SECRET?.trim();

  if (!email || !passwordHash || !secret) {
    throw new Error(
      "Admin authentication environment variables (ADMIN_EMAIL, ADMIN_PASSWORD_HASH, AUTH_SECRET) must be configured."
    );
  }
  if (secret.length < 32) {
    throw new Error("AUTH_SECRET must be at least 32 characters long.");
  }
  return { email, passwordHash, secret };
}

export function isAwsConfigured(): boolean {
  return Boolean(process.env.DYNAMODB_TABLE_NAME || process.env.AWS_REGION || process.env.APP_REGION);
}

/**
 * Returns true only when DynamoDB connection details or AWS runtime credentials
 * are explicitly present. Avoids blocking every SSR navigation on EC2/IMDS
 * credential timeouts (`169.254.169.254`) in unconfigured local dev environments.
 */
export function isDynamoRuntimeConfigured(): boolean {
  return Boolean(
    process.env.DYNAMODB_ENDPOINT ||
      process.env.DYNAMODB_TABLE_NAME ||
      (process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY) ||
      process.env.AWS_PROFILE ||
      process.env.AWS_EXECUTION_ENV ||
      process.env.AWS_CONTAINER_CREDENTIALS_RELATIVE_URI ||
      process.env.AWS_CONTAINER_CREDENTIALS_FULL_URI ||
      process.env.AWS_WEB_IDENTITY_TOKEN_FILE
  );
}

