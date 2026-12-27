import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import type { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";
import { __setDynamoDocClientForTest } from "../src/lib/aws/dynamodb";
import { createCategory, listCategoriesByMetal } from "../src/lib/db/categories.repo";
import { commitUploadedImages, getAlbumWithDesigns } from "../src/lib/db/designs.repo";

describe("DynamoDB single-table repositories (zero Scan)", () => {
  afterEach(() => {
    __setDynamoDocClientForTest(null);
  });

  it("uses Query (never Scan) when listing categories by metal", async () => {
    const sentCommands: string[] = [];
    const mockClient = {
      send: async (cmd: { constructor: { name: string }; input: Record<string, unknown> }) => {
        sentCommands.push(cmd.constructor.name);
        if (cmd.constructor.name === "QueryCommand") {
          return {
            Items: [
              {
                id: "c1",
                metal: "gold",
                name: "Temple Necklaces",
                slug: "temple-necklaces",
                description: "Sacred motifs",
                sortOrder: 10,
                isActive: true,
                isFeatured: true,
                albumCount: 2,
                createdAt: "2026-01-01T00:00:00.000Z",
                updatedAt: "2026-01-01T00:00:00.000Z",
              },
            ],
          };
        }
        return {};
      },
    } as unknown as DynamoDBDocumentClient;

    __setDynamoDocClientForTest(mockClient);
    const categories = await listCategoriesByMetal("gold", { activeOnly: true });
    assert.equal(categories.length, 1);
    assert.equal(categories[0].slug, "temple-necklaces");
    assert.deepEqual(sentCommands, ["QueryCommand"]);
    assert.equal(sentCommands.includes("ScanCommand"), false);
  });

  it("creates a category and checks slug uniqueness via GSI1 Query", async () => {
    const ops: string[] = [];
    const mockClient = {
      send: async (cmd: { constructor: { name: string } }) => {
        ops.push(cmd.constructor.name);
        if (cmd.constructor.name === "QueryCommand") {
          return { Items: [] };
        }
        return {};
      },
    } as unknown as DynamoDBDocumentClient;

    __setDynamoDocClientForTest(mockClient);
    const created = await createCategory({ metal: "silver", name: "Payals & Anklets" });
    assert.equal(created.slug, "payals-anklets");
    assert.deepEqual(ops, ["QueryCommand", "PutCommand"]);
  });

  it("batches 50 uploaded images in chunks of <= 25 items per BatchWriteCommand", async () => {
    const batchSizes: number[] = [];
    const mockClient = {
      send: async (cmd: { constructor: { name: string }; input: Record<string, unknown> }) => {
        if (cmd.constructor.name === "GetCommand") {
          return {
            Item: {
              id: "alb-1",
              categoryId: "cat-1",
              categoryName: "Bridal Harams",
              metal: "gold",
              title: "Royal Bridal 2026",
              slug: "royal-bridal-2026",
              description: "",
              status: "published",
              sortOrder: 10,
              isFeatured: false,
              designCount: 0,
              tags: [],
              createdAt: "2026-01-01T00:00:00.000Z",
              updatedAt: "2026-01-01T00:00:00.000Z",
            },
          };
        }
        if (cmd.constructor.name === "BatchWriteCommand") {
          const reqItems = cmd.input.RequestItems as Record<string, unknown[]>;
          const tableKey = Object.keys(reqItems)[0];
          batchSizes.push(reqItems[tableKey].length);
          return { UnprocessedItems: {} };
        }
        return {};
      },
    } as unknown as DynamoDBDocumentClient;

    __setDynamoDocClientForTest(mockClient);
    const images = Array.from({ length: 50 }, (_, idx) => ({
      filename: `haram-${idx + 1}.jpg`,
      originalKey: `catalogue/gold/alb-1/orig/haram-${idx + 1}.jpg`,
      thumbKey: `catalogue/gold/alb-1/thumb/haram-${idx + 1}.webp`,
      contentType: "image/jpeg",
      sizeBytes: 350000,
    }));

    const result = await commitUploadedImages({
      albumId: "alb-1",
      mode: "design_per_image",
      status: "published",
      setFirstAsAlbumCover: true,
      images,
    });

    assert.equal(result.createdDesigns.length, 50);
    // 50 designs * 3 items each (summary + meta + image) = 150 items => 6 batches of 25
    assert.deepEqual(batchSizes, [25, 25, 25, 25, 25, 25]);
    assert.ok(batchSizes.every((size) => size <= 25));
  });

  it("loads album meta and design cards in one single Query", async () => {
    let queryCount = 0;
    const mockClient = {
      send: async (cmd: { constructor: { name: string } }) => {
        if (cmd.constructor.name === "QueryCommand") {
          queryCount += 1;
          return {
            Items: [
              { PK: "ALBUM#a1", SK: "META", id: "a1", title: "Bridal Gold", metal: "gold", slug: "bridal-gold", categoryId: "c1", status: "published", sortOrder: 1, isFeatured: true, designCount: 1, tags: [], createdAt: "2026-01-01", updatedAt: "2026-01-01" },
              { PK: "ALBUM#a1", SK: "DESIGN#d1", id: "d1", albumId: "a1", categoryId: "c1", metal: "gold", title: "Lakshmi Haram", designCode: "GVR-G-001", slug: "lakshmi-haram", status: "published", sortOrder: 10, isFeatured: false, primaryImageKey: "k1", primaryThumbKey: "t1", imageCount: 1, tags: [], createdAt: "2026-01-01", updatedAt: "2026-01-01" },
            ],
          };
        }
        return {};
      },
    } as unknown as DynamoDBDocumentClient;

    __setDynamoDocClientForTest(mockClient);
    const { album, designs } = await getAlbumWithDesigns("a1", { publishedOnly: true });
    assert.equal(queryCount, 1);
    assert.equal(album?.title, "Bridal Gold");
    assert.equal(designs.length, 1);
    assert.equal(designs[0].designCode, "GVR-G-001");
  });
});

