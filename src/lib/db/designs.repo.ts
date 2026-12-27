import { randomUUID } from "node:crypto";
import {
  BatchWriteCommand,
  DeleteCommand,
  GetCommand,
  PutCommand,
  QueryCommand,
  UpdateCommand,
} from "@aws-sdk/lib-dynamodb";
import { getDynamoDocClient, getTableName } from "../aws/dynamodb";
import type {
  AlbumRecord,
  DesignDetailRecord,
  DesignImageRecord,
  DesignSummaryRecord,
  MetalType,
  PublishStatus,
} from "../types";
import { chunkArray, generateDesignCode, slugify, titleFromFilename } from "../utils";
import { getAlbumById, incrementAlbumDesignCount } from "./albums.repo";
import { Keys, TABLE_INDEXES } from "./keys";

function toDesignSummary(item: Record<string, unknown>): DesignSummaryRecord {
  return {
    id: String(item.id),
    albumId: String(item.albumId),
    albumTitle: item.albumTitle ? String(item.albumTitle) : undefined,
    albumSlug: item.albumSlug ? String(item.albumSlug) : undefined,
    categoryId: String(item.categoryId),
    categoryName: item.categoryName ? String(item.categoryName) : undefined,
    metal: item.metal as MetalType,
    title: String(item.title),
    designCode: String(item.designCode),
    slug: String(item.slug),
    purity: item.purity ? String(item.purity) : undefined,
    weightApprox: item.weightApprox ? String(item.weightApprox) : undefined,
    description: String(item.description ?? ""),
    status: (item.status as PublishStatus) ?? "published",
    sortOrder: Number(item.sortOrder ?? 100),
    isFeatured: Boolean(item.isFeatured ?? false),
    primaryImageKey: String(item.primaryImageKey ?? ""),
    primaryThumbKey: String(item.primaryThumbKey ?? ""),
    imageCount: Number(item.imageCount ?? 1),
    tags: Array.isArray(item.tags) ? item.tags.map(String) : [],
    createdAt: String(item.createdAt),
    updatedAt: String(item.updatedAt),
  };
}

function toDesignImage(item: Record<string, unknown>): DesignImageRecord {
  return {
    id: String(item.id),
    designId: String(item.designId),
    albumId: String(item.albumId),
    metal: item.metal as MetalType,
    originalKey: String(item.originalKey),
    thumbKey: String(item.thumbKey),
    altText: String(item.altText ?? ""),
    contentType: String(item.contentType ?? "image/jpeg"),
    sizeBytes: Number(item.sizeBytes ?? 0),
    width: item.width ? Number(item.width) : undefined,
    height: item.height ? Number(item.height) : undefined,
    sortOrder: Number(item.sortOrder ?? 0),
    isPrimary: Boolean(item.isPrimary ?? false),
    createdAt: String(item.createdAt),
  };
}

/**
 * Single DynamoDB Query fetching an Album's META item AND all its DESIGN# summary cards.
 */
export async function getAlbumWithDesigns(
  albumId: string,
  options?: { publishedOnly?: boolean }
): Promise<{ album: AlbumRecord | null; designs: DesignSummaryRecord[] }> {
  const client = getDynamoDocClient();
  const res = await client.send(
    new QueryCommand({
      TableName: getTableName(),
      KeyConditionExpression: "PK = :pk",
      ExpressionAttributeValues: {
        ":pk": `ALBUM#${albumId}`,
      },
    })
  );

  let album: AlbumRecord | null = null;
  const designs: DesignSummaryRecord[] = [];

  for (const raw of res.Items ?? []) {
    const item = raw as Record<string, unknown>;
    if (item.SK === "META") {
      album = item as unknown as AlbumRecord;
    } else if (String(item.SK).startsWith("DESIGN#")) {
      const summary = toDesignSummary(item);
      if (!options?.publishedOnly || summary.status === "published") {
        designs.push(summary);
      }
    }
  }

  designs.sort((a, b) => a.sortOrder - b.sortOrder || b.createdAt.localeCompare(a.createdAt));
  return { album, designs };
}

export async function getDesignBySlug(slug: string): Promise<DesignDetailRecord | null> {
  const client = getDynamoDocClient();
  const key = Keys.designSummaryGsi1(slug);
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

  const summaryItem = res.Items?.[0] as Record<string, unknown> | undefined;
  if (!summaryItem) return null;
  return getDesignDetailById(String(summaryItem.id));
}

/**
 * Single DynamoDB Query fetching a Design's META record AND all its IMG# metadata items.
 */
export async function getDesignDetailById(designId: string): Promise<DesignDetailRecord | null> {
  const client = getDynamoDocClient();
  const res = await client.send(
    new QueryCommand({
      TableName: getTableName(),
      KeyConditionExpression: "PK = :pk",
      ExpressionAttributeValues: {
        ":pk": `DESIGN#${designId}`,
      },
    })
  );

  let meta: DesignSummaryRecord | null = null;
  const images: DesignImageRecord[] = [];

  for (const raw of res.Items ?? []) {
    const item = raw as Record<string, unknown>;
    if (item.SK === "META") {
      meta = toDesignSummary(item);
    } else if (String(item.SK).startsWith("IMG#")) {
      images.push(toDesignImage(item));
    }
  }

  if (!meta) return null;
  images.sort((a, b) => a.sortOrder - b.sortOrder);
  return { ...meta, images };
}

export async function listFeaturedDesigns(limit = 10): Promise<DesignSummaryRecord[]> {
  const client = getDynamoDocClient();
  const res = await client.send(
    new QueryCommand({
      TableName: getTableName(),
      IndexName: TABLE_INDEXES.GSI1,
      KeyConditionExpression: "GSI1PK = :pk",
      ExpressionAttributeValues: {
        ":pk": "FEATURED#DESIGN",
      },
      Limit: limit,
    })
  );
  return (res.Items ?? [])
    .map((item) => toDesignSummary(item as Record<string, unknown>))
    .filter((d) => d.status === "published");
}

export async function listDesignsByMetal(
  metal: MetalType,
  options?: { status?: PublishStatus; limit?: number }
): Promise<DesignSummaryRecord[]> {
  const client = getDynamoDocClient();
  const res = await client.send(
    new QueryCommand({
      TableName: getTableName(),
      IndexName: TABLE_INDEXES.GSI2,
      KeyConditionExpression: options?.status
        ? "GSI2PK = :pk AND begins_with(GSI2SK, :skPrefix)"
        : "GSI2PK = :pk",
      ExpressionAttributeValues: {
        ":pk": `DESIGNS#${metal}`,
        ...(options?.status ? { ":skPrefix": `${options.status}#` } : {}),
      },
      ...(options?.limit ? { Limit: options.limit } : {}),
    })
  );
  return (res.Items ?? [])
    .map((item) => toDesignSummary(item as Record<string, unknown>))
    .sort((a, b) => a.sortOrder - b.sortOrder || b.createdAt.localeCompare(a.createdAt));
}

async function batchWriteWithRetry(
  items: Array<Record<string, unknown>>,
  maxAttempts = 4
): Promise<void> {
  const client = getDynamoDocClient();
  const tableName = getTableName();
  const chunks = chunkArray(items, 25); // DynamoDB BatchWriteItem max = 25

  for (const chunk of chunks) {
    let pending = chunk.map((Item) => ({ PutRequest: { Item } }));
    for (let attempt = 0; attempt < maxAttempts && pending.length > 0; attempt++) {
      const res = await client.send(
        new BatchWriteCommand({
          RequestItems: {
            [tableName]: pending,
          },
        })
      );
      const unprocessed = res.UnprocessedItems?.[tableName] ?? [];
      pending = unprocessed as typeof pending;
      if (pending.length > 0) {
        await new Promise((resolve) => setTimeout(resolve, 100 * 2 ** attempt));
      }
    }
    if (pending.length > 0) {
      throw new Error(`Failed to persist ${pending.length} DynamoDB items after retries.`);
    }
  }
}

export interface BatchUploadedImageInput {
  filename: string;
  title?: string;
  designCode?: string;
  purity?: string;
  weightApprox?: string;
  description?: string;
  originalKey: string;
  thumbKey: string;
  contentType: string;
  sizeBytes: number;
  width?: number;
  height?: number;
}

/**
 * Commits up to 50 uploaded images in DynamoDB using chunked BatchWriteItem.
 * - Mode `design_per_image`: creates 1 Design summary + 1 Design detail + 1 Image metadata item per upload.
 * - Mode `attach_to_design`: appends all Image metadata items to an existing Design.
 */
export async function commitUploadedImages(params: {
  albumId: string;
  mode: "design_per_image" | "attach_to_design";
  targetDesignId?: string;
  status: PublishStatus;
  setFirstAsAlbumCover?: boolean;
  images: BatchUploadedImageInput[];
}): Promise<{ createdDesigns: DesignSummaryRecord[]; attachedImageCount: number }> {
  const album = await getAlbumById(params.albumId);
  if (!album) {
    throw new Error("Target album not found.");
  }

  const now = new Date().toISOString();

  if (params.mode === "attach_to_design") {
    if (!params.targetDesignId) {
      throw new Error("targetDesignId is required when attaching images to an existing design.");
    }
    const existingDesign = await getDesignDetailById(params.targetDesignId);
    if (!existingDesign) {
      throw new Error("Target design not found.");
    }

    const startOrder = existingDesign.images.length;
    const imageItems: Array<Record<string, unknown>> = params.images.map((img, idx) => {
      const imageId = randomUUID().slice(0, 12);
      const record: DesignImageRecord = {
        id: imageId,
        designId: existingDesign.id,
        albumId: album.id,
        metal: album.metal,
        originalKey: img.originalKey,
        thumbKey: img.thumbKey,
        altText: img.title || existingDesign.title,
        contentType: img.contentType,
        sizeBytes: img.sizeBytes,
        width: img.width,
        height: img.height,
        sortOrder: startOrder + idx,
        isPrimary: false,
        createdAt: now,
      };
      return {
        ...Keys.designImage(existingDesign.id, record.sortOrder, record.id),
        entityType: "DESIGN_IMAGE",
        ...record,
      };
    });

    await batchWriteWithRetry(imageItems);

    const client = getDynamoDocClient();
    const delta = params.images.length;
    await Promise.all([
      client.send(
        new UpdateCommand({
          TableName: getTableName(),
          Key: Keys.designMeta(existingDesign.id),
          UpdateExpression: "ADD imageCount :delta SET updatedAt = :now",
          ExpressionAttributeValues: { ":delta": delta, ":now": now },
        })
      ),
      client.send(
        new UpdateCommand({
          TableName: getTableName(),
          Key: Keys.designInAlbum(album.id, existingDesign.id),
          UpdateExpression: "ADD imageCount :delta SET updatedAt = :now",
          ExpressionAttributeValues: { ":delta": delta, ":now": now },
        })
      ),
    ]);

    return { createdDesigns: [], attachedImageCount: delta };
  }

  // Default mode: create 1 design per uploaded image (up to 50)
  const itemsToWrite: Array<Record<string, unknown>> = [];
  const createdDesigns: DesignSummaryRecord[] = [];

  params.images.forEach((img, idx) => {
    const designId = randomUUID().slice(0, 12);
    const imageId = randomUUID().slice(0, 12);
    const title = img.title?.trim() || titleFromFilename(img.filename);
    const designCode = img.designCode?.trim() || generateDesignCode(album.metal, designId);
    const slug = `${slugify(title)}-${designId.slice(0, 6)}`;
    const sortOrder = 100 + idx;

    const summary: DesignSummaryRecord = {
      id: designId,
      albumId: album.id,
      albumTitle: album.title,
      albumSlug: album.slug,
      categoryId: album.categoryId,
      categoryName: album.categoryName,
      metal: album.metal,
      title,
      designCode,
      slug,
      purity: img.purity || (album.metal === "gold" ? "22K Hallmarked" : "92.5 Sterling"),
      weightApprox: img.weightApprox,
      description: img.description ?? "",
      status: params.status,
      sortOrder,
      isFeatured: false,
      primaryImageKey: img.originalKey,
      primaryThumbKey: img.thumbKey,
      imageCount: 1,
      tags: album.tags,
      createdAt: now,
      updatedAt: now,
    };

    const imageRecord: DesignImageRecord = {
      id: imageId,
      designId,
      albumId: album.id,
      metal: album.metal,
      originalKey: img.originalKey,
      thumbKey: img.thumbKey,
      altText: `${title} — GVR Gold & Silver`,
      contentType: img.contentType,
      sizeBytes: img.sizeBytes,
      width: img.width,
      height: img.height,
      sortOrder: 0,
      isPrimary: true,
      createdAt: now,
    };

    // 1. Summary card in ALBUM#<albumId> partition
    itemsToWrite.push({
      ...Keys.designInAlbum(album.id, designId),
      ...Keys.designSummaryGsi1(slug),
      ...Keys.designSummaryGsi2(album.metal, params.status, sortOrder, designId),
      entityType: "DESIGN_SUMMARY",
      ...summary,
    });

    // 2. Detail record in DESIGN#<designId> partition
    itemsToWrite.push({
      ...Keys.designMeta(designId),
      entityType: "DESIGN_META",
      ...summary,
    });

    // 3. Image metadata record in DESIGN#<designId> partition
    itemsToWrite.push({
      ...Keys.designImage(designId, 0, imageId),
      entityType: "DESIGN_IMAGE",
      ...imageRecord,
    });

    createdDesigns.push(summary);
  });

  await batchWriteWithRetry(itemsToWrite);

  const first = params.images[0];
  const shouldSetCover =
    Boolean(params.setFirstAsAlbumCover || !album.coverImageKey) && Boolean(first);
  await incrementAlbumDesignCount(
    album.id,
    createdDesigns.length,
    shouldSetCover && first
      ? { coverImageKey: first.originalKey, coverThumbKey: first.thumbKey }
      : undefined
  );

  return { createdDesigns, attachedImageCount: params.images.length };
}

export async function updateDesign(
  designId: string,
  patch: Partial<{
    title: string;
    designCode: string;
    purity: string;
    weightApprox: string;
    description: string;
    status: PublishStatus;
    sortOrder: number;
    isFeatured: boolean;
    tags: string[];
    primaryImageKey: string;
    primaryThumbKey: string;
  }>
): Promise<DesignDetailRecord> {
  const existing = await getDesignDetailById(designId);
  if (!existing) {
    throw new Error("Design not found.");
  }

  const updatedSummary: DesignSummaryRecord = {
    id: existing.id,
    albumId: existing.albumId,
    albumTitle: existing.albumTitle,
    albumSlug: existing.albumSlug,
    categoryId: existing.categoryId,
    categoryName: existing.categoryName,
    metal: existing.metal,
    title: patch.title ?? existing.title,
    designCode: patch.designCode ?? existing.designCode,
    slug: existing.slug,
    purity: patch.purity ?? existing.purity,
    weightApprox: patch.weightApprox ?? existing.weightApprox,
    description: patch.description ?? existing.description,
    status: patch.status ?? existing.status,
    sortOrder: patch.sortOrder ?? existing.sortOrder,
    isFeatured: patch.isFeatured ?? existing.isFeatured,
    primaryImageKey: patch.primaryImageKey ?? existing.primaryImageKey,
    primaryThumbKey: patch.primaryThumbKey ?? existing.primaryThumbKey,
    imageCount: existing.imageCount,
    tags: patch.tags ?? existing.tags,
    createdAt: existing.createdAt,
    updatedAt: new Date().toISOString(),
  };

  const client = getDynamoDocClient();
  const metaItem: Record<string, unknown> = {
    ...Keys.designMeta(updatedSummary.id),
    entityType: "DESIGN_META",
    ...updatedSummary,
    ...(updatedSummary.isFeatured
      ? Keys.featuredDesignGsi1(updatedSummary.sortOrder, updatedSummary.id)
      : {}),
  };

  const summaryItem: Record<string, unknown> = {
    ...Keys.designInAlbum(updatedSummary.albumId, updatedSummary.id),
    ...Keys.designSummaryGsi1(updatedSummary.slug),
    ...Keys.designSummaryGsi2(
      updatedSummary.metal,
      updatedSummary.status,
      updatedSummary.sortOrder,
      updatedSummary.id
    ),
    entityType: "DESIGN_SUMMARY",
    ...updatedSummary,
  };

  await Promise.all([
    client.send(new PutCommand({ TableName: getTableName(), Item: metaItem })),
    client.send(new PutCommand({ TableName: getTableName(), Item: summaryItem })),
  ]);

  return {
    ...updatedSummary,
    images: existing.images,
  };
}

export async function deleteDesign(designId: string): Promise<{ deletedImageKeys: string[] }> {
  const existing = await getDesignDetailById(designId);
  if (!existing) {
    return { deletedImageKeys: [] };
  }

  const client = getDynamoDocClient();
  const deleteKeys = [
    Keys.designMeta(existing.id),
    Keys.designInAlbum(existing.albumId, existing.id),
    ...existing.images.map((img) =>
      Keys.designImage(existing.id, img.sortOrder, img.id)
    ),
  ];

  const chunks = chunkArray(deleteKeys, 25);
  for (const chunk of chunks) {
    await client.send(
      new BatchWriteCommand({
        RequestItems: {
          [getTableName()]: chunk.map((Key) => ({ DeleteRequest: { Key } })),
        },
      })
    );
  }

  await incrementAlbumDesignCount(existing.albumId, -1);

  const imageKeys = Array.from(
    new Set(
      existing.images.flatMap((img) => [img.originalKey, img.thumbKey]).filter(Boolean)
    )
  );
  return { deletedImageKeys: imageKeys };
}

export async function getDesignByIdSimple(designId: string): Promise<DesignSummaryRecord | null> {
  const client = getDynamoDocClient();
  const res = await client.send(
    new GetCommand({
      TableName: getTableName(),
      Key: Keys.designMeta(designId),
    })
  );
  return res.Item ? toDesignSummary(res.Item as Record<string, unknown>) : null;
}

