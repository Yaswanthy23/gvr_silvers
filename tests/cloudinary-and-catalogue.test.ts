import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildCloudinaryUrl,
  isCloudinaryConfigured,
  signCloudinaryUploadParams,
} from "../src/lib/media/cloudinary";
import {
  getGoldHeroShowcaseSlides,
  getSampleAlbumsByMetal,
  getSampleCategories,
  getSampleDesignsByMetal,
} from "../src/lib/db/sampleCatalogue";

describe("Cloudinary adapter & sample catalogue integrity", () => {
  it("never fakes Cloudinary credentials or uploads when unconfigured", () => {
    const prevKey = process.env.CLOUDINARY_API_KEY;
    const prevSecret = process.env.CLOUDINARY_API_SECRET;
    delete process.env.CLOUDINARY_API_KEY;
    delete process.env.CLOUDINARY_API_SECRET;

    assert.equal(isCloudinaryConfigured(), false);
    assert.throws(() => signCloudinaryUploadParams({ folder: "gvr/gold" }), /not configured/i);

    // Local public image paths pass through unchanged
    assert.equal(
      buildCloudinaryUrl("/images/catalogue/gold/necklaces.jpg", { width: 640 }),
      "/images/catalogue/gold/necklaces.jpg"
    );

    // Existing Cloudinary URL gets transformation params injected cleanly
    const transformed = buildCloudinaryUrl(
      "https://res.cloudinary.com/demo/image/upload/v1/gvr/ring.jpg",
      { width: 640, crop: "fill" }
    );
    assert.equal(
      transformed,
      "https://res.cloudinary.com/demo/image/upload/f_auto,q_auto,w_640,c_fill/v1/gvr/ring.jpg"
    );

    if (prevKey) process.env.CLOUDINARY_API_KEY = prevKey;
    if (prevSecret) process.env.CLOUDINARY_API_SECRET = prevSecret;
  });

  it("includes all 10 unique Gold categories and 11 unique Silver categories with 4 designs each", () => {
    const goldCats = getSampleCategories("gold");
    const silverCats = getSampleCategories("silver");
    assert.equal(goldCats.length, 10);
    assert.equal(silverCats.length, 11);

    const goldSlides = getGoldHeroShowcaseSlides();
    assert.equal(goldSlides.length, 10);

    // No image reused across unrelated categories
    const allImages = [...goldCats, ...silverCats].map((c) => c.coverImageKey);
    assert.equal(new Set(allImages).size, 21);

    // At least 4 sample designs per category
    assert.equal(getSampleDesignsByMetal("gold").length, 40);
    assert.equal(getSampleDesignsByMetal("silver").length, 44);
    assert.equal(getSampleAlbumsByMetal("gold").length, 10);
    assert.equal(getSampleAlbumsByMetal("silver").length, 11);
  });
});
