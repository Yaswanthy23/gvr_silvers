import { randomUUID } from "node:crypto";
import {
  DeleteCommand,
  GetCommand,
  PutCommand,
  QueryCommand,
  TransactWriteCommand,
  UpdateCommand,
} from "@aws-sdk/lib-dynamodb";
import { getDynamoDocClient, getTableName } from "../aws/dynamodb";
import type { AlbumRecord, MetalType, PublishStatus } from "../types";
import { slugify } from "../utils";
import { getCategoryById, incrementCategoryAlbumCount } from "./categories.repo";
import { Keys, TABLE_INDEXES } from "./keys";

function toAlbumRecord(item: Record<string, unknown>): AlbumRecord {
  return {
    id: String(item.id),
    categoryId: String(item.categoryId),
    categoryName: item.categoryName ? String(item.categoryName) : undefined,
    categorySlug: item.categorySlug ? String(item.categorySlug) : undefined,
    metal: item.metal as MetalType,
    title: String(item.title),
    slug: String(item.slug),
    description: String(item.description ?? ""),
    coverImageKey: item.coverImageKey ? String(item.coverImageKey) : undefined,
    coverThumbKey: item.coverThumbKey ? String(item.coverThumbKey) : undefined,
    status: (item.status as PublishStatus) ?? "published",
    sortOrder: Number(item.sortOrder ?? 100),
    isFeatured: Boolean(item.isFeatured ?? false),
    designCount: Number(item.designCount ?? 0),
    tags: Array.isArray(item.tags) ? item.tags.map(String) : [],
    createdAt: String(item.createdAt),
    updatedAt: String(item.updatedAt),
  };
}

export async function getAlbumById(albumId: string): Promise<AlbumRecord | null> {
  const client = getDynamoDocClient();
  const res = await client.send(
    new GetCommand({
      TableName: getTableName(),
      Key: Keys.albumMeta(albumId),
    })
  );
  return res.Item ? toAlbumRecord(res.Item as Record<string, unknown>) : null;
}

export async function getAlbumBySlug(slug: string): Promise<AlbumRecord | null> {
  const client = getDynamoDocClient();
  const aliasRes = await client.send(
    new GetCommand({
      TableName: getTableName(),
      Key: Keys.albumSlugAlias(slug),
    })
  );
  const albumId = aliasRes.Item?.albumId ? String(aliasRes.Item.albumId) : null;
  if (!albumId) return null;
  return getAlbumById(albumId);
}

export async function listAlbumsByCategory(
  categoryId: string,
  options?: { status?: PublishStatus }
): Promise<AlbumRecord[]> {
  const client = getDynamoDocClient();
  const skPrefix = options?.status ? `ALBUM#${options.status}#` : "ALBUM#";
  const res = await client.send(
    new QueryCommand({
      TableName: getTableName(),
      IndexName: TABLE_INDEXES.GSI1,
      KeyConditionExpression: "GSI1PK = :pk AND begins_with(GSI1SK, :skPrefix)",
      ExpressionAttributeValues: {
        ":pk": `CAT#${categoryId}`,
        ":skPrefix": skPrefix,
      },
    })
  );
  return (res.Items ?? [])
    .map((item) => toAlbumRecord(item as Record<string, unknown>))
    .sort((a, b) => a.sortOrder - b.sortOrder || b.createdAt.localeCompare(a.createdAt));
}

export async function listAlbumsByMetal(
  metal: MetalType,
  options?: { status?: PublishStatus; limit?: number }
): Promise<AlbumRecord[]> {
  const client = getDynamoDocClient();
  const res = await client.send(
    new QueryCommand({
      TableName: getTableName(),
      IndexName: TABLE_INDEXES.GSI2,
      KeyConditionExpression: options?.status
        ? "GSI2PK = :pk AND begins_with(GSI2SK, :skPrefix)"
        : "GSI2PK = :pk",
      ExpressionAttributeValues: {
        ":pk": `ALBUMS#${metal}`,
        ...(options?.status ? { ":skPrefix": `${options.status}#` } : {}),
      },
      ...(options?.limit ? { Limit: options.limit } : {}),
    })
  );
  return (res.Items ?? [])
    .map((item) => toAlbumRecord(item as Record<string, unknown>))
    .sort((a, b) => a.sortOrder - b.sortOrder || b.createdAt.localeCompare(a.createdAt));
}

export async function listFeaturedAlbums(limit = 8): Promise<AlbumRecord[]> {
  const client = getDynamoDocClient();
  const res = await client.send(
    new QueryCommand({
      TableName: getTableName(),
      KeyConditionExpression: "PK = :pk",
      ExpressionAttributeValues: {
        ":pk": Keys.featuredAlbumPk,
      },
      Limit: limit,
    })
  );
  return (res.Items ?? [])
    .map((item) => toAlbumRecord(item as Record<string, unknown>))
    .filter((album) => album.status === "published");
}

export async function createAlbum(input: {
  categoryId: string;
  metal: MetalType;
  title: string;
  slug?: string;
  description?: string;
  coverImageKey?: string;
  coverThumbKey?: string;
  status?: PublishStatus;
  sortOrder?: number;
  isFeatured?: boolean;
  tags?: string[];
}): Promise<AlbumRecord> {
  const category = await getCategoryById(input.categoryId);
  if (!category) {
    throw new Error("Selected category does not exist.");
  }

  const baseSlug = input.slug ? slugify(input.slug) : slugify(input.title);
  const existingAlias = await getAlbumBySlug(baseSlug);
  const finalSlug = existingAlias ? `${baseSlug}-${randomUUID().slice(0, 4)}` : baseSlug;

  const id = randomUUID().slice(0, 12);
  const now = new Date().toISOString();
  const record: AlbumRecord = {
    id,
    categoryId: category.id,
    categoryName: category.name,
    categorySlug: category.slug,
    metal: category.metal,
    title: input.title,
    slug: finalSlug,
    description: input.description ?? "",
    coverImageKey: input.coverImageKey,
    coverThumbKey: input.coverThumbKey,
    status: input.status ?? "published",
    sortOrder: input.sortOrder ?? 100,
    isFeatured: input.isFeatured ?? false,
    designCount: 0,
    tags: input.tags ?? [],
    createdAt: now,
    updatedAt: now,
  };

  const client = getDynamoDocClient();
  const transactItems: NonNullable<ConstructorParameters<typeof TransactWriteCommand>[0]["TransactItems"]> = [
    {
      Put: {
        TableName: getTableName(),
        Item: {
          ...Keys.albumMeta(record.id),
          ...Keys.albumGsi1(record.categoryId, record.status, record.sortOrder, record.id),
          ...Keys.albumGsi2(record.metal, record.status, record.sortOrder, record.id),
          entityType: "ALBUM",
          ...record,
        },
        ConditionExpression: "attribute_not_exists(PK)",
      },
    },
    {
      Put: {
        TableName: getTableName(),
        Item: {
          ...Keys.albumSlugAlias(record.slug),
          entityType: "ALBUM_SLUG",
          albumId: record.id,
        },
        ConditionExpression: "attribute_not_exists(PK)",
      },
    },
  ];

  if (record.isFeatured) {
    transactItems.push({
      Put: {
        TableName: getTableName(),
        Item: {
          ...Keys.featuredAlbum(record.sortOrder, record.id),
          entityType: "FEATURED_ALBUM",
          ...record,
        },
      },
    });
  }

  await client.send(new TransactWriteCommand({ TransactItems: transactItems }));
  await incrementCategoryAlbumCount(record.metal, record.categoryId, 1);
  return record;
}

export async function updateAlbum(
  albumId: string,
  patch: Partial<{
    title: string;
    description: string;
    coverImageKey: string;
    coverThumbKey: string;
    status: PublishStatus;
    sortOrder: number;
    isFeatured: boolean;
    tags: string[];
  }>
): Promise<AlbumRecord> {
  const existing = await getAlbumById(albumId);
  if (!existing) {
    throw new Error("Album not found.");
  }

  const updated: AlbumRecord = {
    ...existing,
    ...patch,
    updatedAt: new Date().toISOString(),
  };

  const client = getDynamoDocClient();
  await client.send(
    new PutCommand({
      TableName: getTableName(),
      Item: {
        ...Keys.albumMeta(updated.id),
        ...Keys.albumGsi1(updated.categoryId, updated.status, updated.sortOrder, updated.id),
        ...Keys.albumGsi2(updated.metal, updated.status, updated.sortOrder, updated.id),
        entityType: "ALBUM",
        ...updated,
      },
    })
  );

  // Sync featured album lookup partition
  if (existing.isFeatured && (!updated.isFeatured || existing.sortOrder !== updated.sortOrder)) {
    await client.send(
      new DeleteCommand({
        TableName: getTableName(),
        Key: Keys.featuredAlbum(existing.sortOrder, existing.id),
      })
    );
  }
  if (updated.isFeatured) {
    await client.send(
      new PutCommand({
        TableName: getTableName(),
        Item: {
          ...Keys.featuredAlbum(updated.sortOrder, updated.id),
          entityType: "FEATURED_ALBUM",
          ...updated,
        },
      })
    );
  }

  return updated;
}

export async function incrementAlbumDesignCount(
  albumId: string,
  delta: number,
  coverUpdate?: { coverImageKey: string; coverThumbKey: string }
): Promise<void> {
  const client = getDynamoDocClient();
  if (coverUpdate) {
    await client.send(
      new UpdateCommand({
        TableName: getTableName(),
        Key: Keys.albumMeta(albumId),
        UpdateExpression:
          "ADD designCount :delta SET updatedAt = :now, coverImageKey = :orig, coverThumbKey = :thumb",
        ExpressionAttributeValues: {
          ":delta": delta,
          ":now": new Date().toISOString(),
          ":orig": coverUpdate.coverImageKey,
          ":thumb": coverUpdate.coverThumbKey,
        },
      })
    );
    return;
  }

  await client.send(
    new UpdateCommand({
      TableName: getTableName(),
      Key: Keys.albumMeta(albumId),
      UpdateExpression: "ADD designCount :delta SET updatedAt = :now",
      ExpressionAttributeValues: {
        ":delta": delta,
        ":now": new Date().toISOString(),
      },
    })
  );
}

export async function deleteAlbum(albumId: string): Promise<void> {
  const existing = await getAlbumById(albumId);
  if (!existing) return;

  const client = getDynamoDocClient();
  const deletes: Array<Promise<unknown>> = [
    client.send(new DeleteCommand({ TableName: getTableName(), Key: Keys.albumMeta(albumId) })),
    client.send(
      new DeleteCommand({ TableName: getTableName(), Key: Keys.albumSlugAlias(existing.slug) })
    ),
  ];
  if (existing.isFeatured) {
    deletes.push(
      client.send(
        new DeleteCommand({
          TableName: getTableName(),
          Key: Keys.featuredAlbum(existing.sortOrder, existing.id),
        })
      )
    );
  }
  await Promise.all(deletes);
  await incrementCategoryAlbumCount(existing.metal, existing.categoryId, -1);
}

