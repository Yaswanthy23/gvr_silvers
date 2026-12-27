import { GetCommand, PutCommand } from "@aws-sdk/lib-dynamodb";
import { getDynamoDocClient, getTableName } from "../aws/dynamodb";
import type { HomepageConfig, SiteSettings } from "../types";
import { DEFAULT_HOMEPAGE_CONFIG, DEFAULT_SITE_SETTINGS } from "./defaults";
import { Keys } from "./keys";

export async function getSiteSettings(): Promise<SiteSettings> {
  const client = getDynamoDocClient();
  const res = await client.send(
    new GetCommand({
      TableName: getTableName(),
      Key: Keys.siteSettings(),
    })
  );
  if (!res.Item) {
    return DEFAULT_SITE_SETTINGS;
  }
  return {
    ...DEFAULT_SITE_SETTINGS,
    ...(res.Item as Partial<SiteSettings>),
  };
}

export async function saveSiteSettings(
  settings: Omit<SiteSettings, "updatedAt">
): Promise<SiteSettings> {
  const record: SiteSettings = {
    ...settings,
    updatedAt: new Date().toISOString(),
  };
  const client = getDynamoDocClient();
  await client.send(
    new PutCommand({
      TableName: getTableName(),
      Item: {
        ...Keys.siteSettings(),
        entityType: "SITE_SETTINGS",
        ...record,
      },
    })
  );
  return record;
}

export async function getHomepageConfig(): Promise<HomepageConfig> {
  const client = getDynamoDocClient();
  const res = await client.send(
    new GetCommand({
      TableName: getTableName(),
      Key: Keys.homepageConfig(),
    })
  );
  if (!res.Item) {
    return DEFAULT_HOMEPAGE_CONFIG;
  }
  return {
    ...DEFAULT_HOMEPAGE_CONFIG,
    ...(res.Item as Partial<HomepageConfig>),
  };
}

export async function saveHomepageConfig(
  config: Omit<HomepageConfig, "updatedAt">
): Promise<HomepageConfig> {
  const record: HomepageConfig = {
    ...config,
    updatedAt: new Date().toISOString(),
  };
  const client = getDynamoDocClient();
  await client.send(
    new PutCommand({
      TableName: getTableName(),
      Item: {
        ...Keys.homepageConfig(),
        entityType: "HOMEPAGE_CONFIG",
        ...record,
      },
    })
  );
  return record;
}

