import { randomUUID } from "node:crypto";
import {
  DeleteCommand,
  GetCommand,
  PutCommand,
  QueryCommand,
  UpdateCommand,
} from "@aws-sdk/lib-dynamodb";
import { getDynamoDocClient, getTableName } from "../aws/dynamodb";
import type { CategoryRecord, MetalType } from "../types";
import { slugify } from "../utils";
import { Keys, TABLE_INDEXES } from "./keys";

function toCategoryRecord(item: Record<string, unknown>): CategoryRecord {
  return {
    id: String(item.id),
    metal: item.metal as MetalType,
    name: String(item.name),
    slug: String(item.slug),
    description: String(item.description ?? ""),
    coverImageKey: item.coverImageKey ? String(item.coverImageKey) : undefined,
    coverThumbKey: item.coverThumbKey ? String(item.coverThumbKey) : undefined,
    sortOrder: Number(item.sortOrder ?? 100),
    isActive: Boolean(item.isActive ?? true),
    isFeatured: Boolean(item.isFeatured ?? false),
    albumCount: Number(item.albumCount ?? 0),
    createdAt: String(item.createdAt),
    updatedAt: String(item.updatedAt),
  };
}

export async function listCategoriesByMetal(
  metal: MetalType,
  options?: { activeOnly?: boolean }
): Promise<CategoryRecord[]> {
  const client = getDynamoDocClient();
  const prefix = Keys.categoryPrefix(metal);
  const res = await client.send(
    new QueryCommand({
      TableName: getTableName(),
      KeyConditionExpression: "PK = :pk AND begins_with(SK, :skPrefix)",
      ExpressionAttributeValues: {
        ":pk": prefix.PK,
        ":skPrefix": prefix.SKPrefix,
      },
    })
  );

  const items = (res.Items ?? []).map((item) => toCategoryRecord(item as Record<string, unknown>));
  const filtered = options?.activeOnly ? items.filter((c) => c.isActive) : items;
  return filtered.sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));
}

export async function getCategoryByMetalAndId(
  metal: MetalType,
  categoryId: string
): Promise<CategoryRecord | null> {
  const client = getDynamoDocClient();
  const res = await client.send(
    new GetCommand({
      TableName: getTableName(),
      Key: Keys.category(metal, categoryId),
    })
  );
  return res.Item ? toCategoryRecord(res.Item as Record<string, unknown>) : null;
}

export async function getCategoryById(categoryId: string): Promise<CategoryRecord | null> {
  const client = getDynamoDocClient();
  const key = Keys.categoryGsi2(categoryId);
  const res = await client.send(
    new QueryCommand({
      TableName: getTableName(),
      IndexName: TABLE_INDEXES.GSI2,
      KeyConditionExpression: "GSI2PK = :pk AND GSI2SK = :sk",
      ExpressionAttributeValues: {
        ":pk": key.GSI2PK,
        ":sk": key.GSI2SK,
      },
      Limit: 1,
    })
  );
  const first = res.Items?.[0];
  return first ? toCategoryRecord(first as Record<string, unknown>) : null;
}

export async function getCategoryBySlug(
  metal: MetalType,
  slug: string
): Promise<CategoryRecord | null> {
  const client = getDynamoDocClient();
  const key = Keys.categoryGsi1(metal, slug);
  const res = await client.send(
    new QueryCommand({
      TableName: getTableName(),
      IndexName: TABLE_INDEXES.GSI1,
      KeyConditionExpression: "GSI1PK = :pk AND GSI1SK = :sk",
      ExpressionAttributeValues: {
        ":pk": key.GSI1PK,
        ":sk": key.GSI1SK,
      },
      Limit: 1,
    })
  );
  const first = res.Items?.[0];
  return first ? toCategoryRecord(first as Record<string, unknown>) : null;
}

export async function createCategory(input: {
  metal: MetalType;
  name: string;
  slug?: string;
  description?: string;
  coverImageKey?: string;
  coverThumbKey?: string;
  sortOrder?: number;
  isActive?: boolean;
  isFeatured?: boolean;
}): Promise<CategoryRecord> {
  const slug = input.slug ? slugify(input.slug) : slugify(input.name);
  const existing = await getCategoryBySlug(input.metal, slug);
  if (existing) {
    throw new Error(`A ${input.metal} category with slug "${slug}" already exists.`);
  }

  const id = randomUUID().slice(0, 12);
  const now = new Date().toISOString();
  const record: CategoryRecord = {
    id,
    metal: input.metal,
    name: input.name,
    slug,
    description: input.description ?? "",
    coverImageKey: input.coverImageKey,
    coverThumbKey: input.coverThumbKey,
    sortOrder: input.sortOrder ?? 100,
    isActive: input.isActive ?? true,
    isFeatured: input.isFeatured ?? false,
    albumCount: 0,
    createdAt: now,
    updatedAt: now,
  };

  const client = getDynamoDocClient();
  await client.send(
    new PutCommand({
      TableName: getTableName(),
      Item: {
        ...Keys.category(record.metal, record.id),
        ...Keys.categoryGsi1(record.metal, record.slug),
        ...Keys.categoryGsi2(record.id),
        entityType: "CATEGORY",
        ...record,
      },
      ConditionExpression: "attribute_not_exists(PK)",
    })
  );

  return record;
}

export async function updateCategory(
  metal: MetalType,
  categoryId: string,
  patch: Partial<{
    name: string;
    slug: string;
    description: string;
    coverImageKey: string;
    coverThumbKey: string;
    sortOrder: number;
    isActive: boolean;
    isFeatured: boolean;
  }>
): Promise<CategoryRecord> {
  const existing = await getCategoryByMetalAndId(metal, categoryId);
  if (!existing) {
    throw new Error("Category not found.");
  }

  const nextSlug = patch.slug ? slugify(patch.slug) : existing.slug;
  if (nextSlug !== existing.slug) {
    const conflict = await getCategoryBySlug(metal, nextSlug);
    if (conflict && conflict.id !== categoryId) {
      throw new Error(`A ${metal} category with slug "${nextSlug}" already exists.`);
    }
  }

  const updated: CategoryRecord = {
    ...existing,
    ...patch,
    slug: nextSlug,
    updatedAt: new Date().toISOString(),
  };

  const client = getDynamoDocClient();
  await client.send(
    new PutCommand({
      TableName: getTableName(),
      Item: {
        ...Keys.category(metal, categoryId),
        ...Keys.categoryGsi1(metal, updated.slug),
        ...Keys.categoryGsi2(categoryId),
        entityType: "CATEGORY",
        ...updated,
      },
    })
  );

  return updated;
}

export async function incrementCategoryAlbumCount(
  metal: MetalType,
  categoryId: string,
  delta: number
): Promise<void> {
  const client = getDynamoDocClient();
  await client.send(
    new UpdateCommand({
      TableName: getTableName(),
      Key: Keys.category(metal, categoryId),
      UpdateExpression: "ADD albumCount :delta SET updatedAt = :now",
      ExpressionAttributeValues: {
        ":delta": delta,
        ":now": new Date().toISOString(),
      },
    })
  );
}

export async function deleteCategory(metal: MetalType, categoryId: string): Promise<void> {
  const client = getDynamoDocClient();
  await client.send(
    new DeleteCommand({
      TableName: getTableName(),
      Key: Keys.category(metal, categoryId),
    })
  );
}

