import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { Keys } from "../src/lib/db/keys";
import {
  albumCreateSchema,
  categoryCreateSchema,
  presignBatchSchema,
} from "../src/lib/validation";
import { buildWhatsAppUrl, generateDesignCode, padSortOrder, slugify } from "../src/lib/utils";

describe("Single-table DynamoDB keys & helpers", () => {
  it("builds consistent PK/SK and GSI keys for categories, albums, designs, and images", () => {
    assert.deepEqual(Keys.siteSettings(), { PK: "CONFIG", SK: "SITE" });
    assert.deepEqual(Keys.homepageConfig(), { PK: "CONFIG", SK: "HOMEPAGE" });
    assert.deepEqual(Keys.category("gold", "cat123"), {
      PK: "METAL#gold",
      SK: "CATEGORY#cat123",
    });
    assert.deepEqual(Keys.categoryGsi1("gold", "bridal-harams"), {
      GSI1PK: "SLUG#CAT#gold#bridal-harams",
      GSI1SK: "META",
    });
    assert.deepEqual(Keys.albumGsi1("cat123", "published", 10, "alb1"), {
      GSI1PK: "CAT#cat123",
      GSI1SK: "ALBUM#published#000010#alb1",
    });
    assert.deepEqual(Keys.designImage("des1", 2, "img1"), {
      PK: "DESIGN#des1",
      SK: "IMG#000002#img1",
    });
  });

  it("formats slugs, sort padding, design codes, and WhatsApp enquiry links", () => {
    assert.equal(slugify("Bridal Temple Harams!"), "bridal-temple-harams");
    assert.equal(padSortOrder(42), "000042");
    assert.equal(generateDesignCode("gold", "abc12345"), "GVR-G-ABC123");
    assert.equal(generateDesignCode("silver", "xyz999"), "GVR-S-XYZ999");
    const wa = buildWhatsAppUrl("+91 98765-43210", "Hello GVR");
    assert.equal(wa, "https://wa.me/919876543210?text=Hello%20GVR");
  });
});

describe("Zod validation schemas", () => {
  it("validates category and album payloads", () => {
    const cat = categoryCreateSchema.safeParse({
      metal: "gold",
      name: "Temple Necklaces",
    });
    assert.equal(cat.success, true);

    const album = albumCreateSchema.safeParse({
      metal: "silver",
      categoryId: "cat1",
      title: "Oxidised Chokers",
    });
    assert.equal(album.success, true);
  });

  it("enforces maximum 50 images per presign upload batch", () => {
    const valid50 = Array.from({ length: 50 }, (_, idx) => ({
      clientId: `c-${idx}`,
      filename: `design-${idx}.jpg`,
      contentType: "image/jpeg" as const,
      sizeBytes: 250000,
    }));

    assert.equal(
      presignBatchSchema.safeParse({
        purpose: "catalogue",
        metal: "gold",
        albumId: "alb1",
        files: valid50,
      }).success,
      true
    );

    const tooMany51 = [
      ...valid50,
      {
        clientId: "c-50",
        filename: "design-50.jpg",
        contentType: "image/jpeg" as const,
        sizeBytes: 250000,
      },
    ];

    const rejected = presignBatchSchema.safeParse({
      purpose: "catalogue",
      metal: "gold",
      albumId: "alb1",
      files: tooMany51,
    });
    assert.equal(rejected.success, false);
  });

  it("rejects disallowed MIME types", () => {
    const res = presignBatchSchema.safeParse({
      purpose: "catalogue",
      metal: "gold",
      albumId: "alb1",
      files: [
        {
          clientId: "bad-1",
          filename: "script.svg",
          contentType: "image/svg+xml",
          sizeBytes: 1000,
        },
      ],
    });
    assert.equal(res.success, false);
  });
});

