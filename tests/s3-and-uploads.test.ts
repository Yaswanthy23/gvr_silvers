import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  generateCatalogueObjectKeys,
  generateHeroVideoKey,
  generateSiteAssetKey,
  isValidManagedS3Key,
} from "../src/lib/aws/s3";
import { presignHeroVideoSchema } from "../src/lib/validation";

describe("S3 object key generation & guards", () => {
  it("generates unique original and WebP thumbnail keys under catalogue/", () => {
    const pair1 = generateCatalogueObjectKeys({
      metal: "gold",
      albumId: "alb-123",
      filename: "Bridal Temple Haram!.JPG",
      contentType: "image/jpeg",
      thumbContentType: "image/webp",
    });
    const pair2 = generateCatalogueObjectKeys({
      metal: "gold",
      albumId: "alb-123",
      filename: "Bridal Temple Haram!.JPG",
      contentType: "image/jpeg",
      thumbContentType: "image/webp",
    });

    assert.notEqual(pair1.originalKey, pair2.originalKey);
    assert.ok(pair1.originalKey.startsWith("catalogue/gold/alb-123/orig/"));
    assert.ok(pair1.originalKey.endsWith("-bridal-temple-haram.jpg"));
    assert.ok(pair1.thumbKey.startsWith("catalogue/gold/alb-123/thumb/"));
    assert.ok(pair1.thumbKey.endsWith("-thumb.webp"));
  });

  it("generates site banner keys and rejects traversal/unmanaged keys", () => {
    const siteKey = generateSiteAssetKey("Hero Banner.png", "image/png");
    assert.ok(siteKey.startsWith("site/banners/"));
    assert.equal(isValidManagedS3Key(siteKey), true);
    assert.equal(isValidManagedS3Key("catalogue/gold/a/orig/x.jpg"), true);
    assert.equal(isValidManagedS3Key("../secrets.txt"), false);
    assert.equal(isValidManagedS3Key("/etc/passwd"), false);
    assert.equal(isValidManagedS3Key("other-prefix/file.jpg"), false);
  });

  it("generates hero craftsmanship video keys under site/hero/video/ and validates format/size", () => {
    const mp4Key = generateHeroVideoKey("Andhra Artisan Craft.MP4", "video/mp4");
    const webmKey = generateHeroVideoKey("Andhra Artisan Craft.webm", "video/webm");
    assert.ok(mp4Key.startsWith("site/hero/video/"));
    assert.ok(mp4Key.endsWith(".mp4"));
    assert.ok(webmKey.endsWith(".webm"));
    assert.equal(isValidManagedS3Key(mp4Key), true);

    assert.equal(
      presignHeroVideoSchema.safeParse({
        filename: "artisan.mp4",
        contentType: "video/mp4",
        sizeBytes: 8 * 1024 * 1024,
      }).success,
      true
    );
    assert.equal(
      presignHeroVideoSchema.safeParse({
        filename: "huge.mp4",
        contentType: "video/mp4",
        sizeBytes: 40 * 1024 * 1024,
      }).success,
      false
    );
    assert.equal(
      presignHeroVideoSchema.safeParse({
        filename: "clip.avi",
        contentType: "video/avi",
        sizeBytes: 1024 * 1024,
      }).success,
      false
    );
  });
});

