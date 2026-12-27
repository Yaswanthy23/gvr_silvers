"use client";

import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  RotateCcw,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { useRef, useState } from "react";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  createThumbnailBlob,
  MAX_BATCH_UPLOAD_COUNT,
  MAX_IMAGE_SIZE_BYTES,
} from "@/lib/media";
import type { DesignSummaryRecord, MetalType } from "@/lib/types";
import { formatBytes } from "@/lib/utils";

type UploadStatus = "queued" | "thumbing" | "uploading" | "done" | "error";

interface QueueItem {
  clientId: string;
  file: File;
  previewUrl: string;
  status: UploadStatus;
  progress: number;
  error?: string;
  attempts: number;
  originalKey?: string;
  thumbKey?: string;
  width?: number;
  height?: number;
}

const CONCURRENCY = 4;
const MAX_RETRY_ATTEMPTS = 3;

function putBlobWithProgress(
  url: string,
  body: Blob | File,
  contentType: string,
  onProgress: (pct: number) => void
): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url, true);
    xhr.setRequestHeader("Content-Type", contentType);
    xhr.upload.onprogress = (evt) => {
      if (evt.lengthComputable) {
        onProgress(Math.round((evt.loaded / evt.total) * 100));
      }
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress(100);
        resolve();
      } else {
        reject(new Error(`S3 upload returned HTTP ${xhr.status}`));
      }
    };
    xhr.onerror = () => reject(new Error("Network error while uploading to S3."));
    xhr.send(body);
  });
}

export function BulkUploader({
  albumId,
  metal,
  existingDesigns,
  onCommitted,
}: {
  albumId: string;
  metal: MetalType;
  existingDesigns: DesignSummaryRecord[];
  onCommitted: () => void;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [items, setItems] = useState<QueueItem[]>([]);
  const [mode, setMode] = useState<"design_per_image" | "attach_to_design">("design_per_image");
  const [targetDesignId, setTargetDesignId] = useState<string>(existingDesigns[0]?.id ?? "");
  const [setFirstAsCover, setSetFirstAsCover] = useState(true);
  const [isRunning, setIsRunning] = useState(false);
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [globalMessage, setGlobalMessage] = useState<string | null>(null);

  function addFiles(fileList: FileList | null) {
    if (!fileList) return;
    setGlobalError(null);
    setGlobalMessage(null);

    const incoming = Array.from(fileList);
    const remainingSlots = MAX_BATCH_UPLOAD_COUNT - items.length;
    if (remainingSlots <= 0) {
      setGlobalError(`Maximum ${MAX_BATCH_UPLOAD_COUNT} images per upload batch.`);
      return;
    }

    const accepted: QueueItem[] = [];
    const warnings: string[] = [];

    for (const file of incoming.slice(0, remainingSlots)) {
      if (
        !ALLOWED_IMAGE_MIME_TYPES.includes(
          file.type as (typeof ALLOWED_IMAGE_MIME_TYPES)[number]
        )
      ) {
        warnings.push(`${file.name}: unsupported format (${file.type || "unknown"}).`);
        continue;
      }
      if (file.size > MAX_IMAGE_SIZE_BYTES) {
        warnings.push(`${file.name}: exceeds 10 MB limit.`);
        continue;
      }
      accepted.push({
        clientId: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
        file,
        previewUrl: URL.createObjectURL(file),
        status: "queued",
        progress: 0,
        attempts: 0,
      });
    }

    if (incoming.length > remainingSlots) {
      warnings.push(
        `Only the first ${remainingSlots} files were queued (max ${MAX_BATCH_UPLOAD_COUNT} per batch).`
      );
    }

    if (warnings.length > 0) {
      setGlobalError(warnings.slice(0, 3).join(" "));
    }

    if (accepted.length > 0) {
      setItems((prev) => [...prev, ...accepted]);
    }
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  function removeItem(clientId: string) {
    setItems((prev) => {
      const target = prev.find((i) => i.clientId === clientId);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((i) => i.clientId !== clientId);
    });
  }

  function patchItem(clientId: string, patch: Partial<QueueItem>) {
    setItems((prev) =>
      prev.map((item) => (item.clientId === clientId ? { ...item, ...patch } : item))
    );
  }

  async function runUpload(targetItems?: QueueItem[]) {
    const queue = (targetItems ?? items).filter(
      (i) => i.status === "queued" || i.status === "error"
    );
    if (queue.length === 0) return;
    if (mode === "attach_to_design" && !targetDesignId) {
      setGlobalError("Select a target design before attaching images.");
      return;
    }

    setIsRunning(true);
    setGlobalError(null);
    setGlobalMessage(null);

    try {
      // Step 1: Request short-lived presigned PUT URLs from Next.js server
      const presignRes = await fetch("/api/admin/uploads/presign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          purpose: "catalogue",
          metal,
          albumId,
          files: queue.map((q) => ({
            clientId: q.clientId,
            filename: q.file.name,
            contentType: q.file.type,
            sizeBytes: q.file.size,
            thumbContentType: "image/webp",
          })),
        }),
      });

      const presignData = await presignRes.json();
      if (!presignRes.ok) {
        throw new Error(presignData.error || "Failed to generate presigned S3 URLs.");
      }

      const presignMap = new Map<
        string,
        {
          originalKey: string;
          thumbKey: string;
          originalUploadUrl: string;
          thumbUploadUrl: string;
        }
      >();
      for (const entry of presignData.uploads ?? []) {
        presignMap.set(entry.clientId, entry);
      }

      // Step 2: Upload original + browser-generated WebP thumbnail with controlled concurrency & retry
      const succeeded: Array<{
        filename: string;
        originalKey: string;
        thumbKey: string;
        contentType: string;
        sizeBytes: number;
        width?: number;
        height?: number;
      }> = [];

      let cursor = 0;

      async function worker() {
        while (cursor < queue.length) {
          const item = queue[cursor++];
          const signed = presignMap.get(item.clientId);
          if (!signed) {
            patchItem(item.clientId, {
              status: "error",
              error: "Missing presigned URL for file.",
            });
            continue;
          }

          let completed = false;
          let lastError = "Upload failed.";

          for (let attempt = 1; attempt <= MAX_RETRY_ATTEMPTS; attempt++) {
            try {
              patchItem(item.clientId, {
                status: "thumbing",
                progress: 5,
                error: undefined,
                attempts: attempt,
              });

              const thumb = await createThumbnailBlob(item.file, 640, 0.8);

              patchItem(item.clientId, { status: "uploading", progress: 15 });

              let origPct = 0;
              let thumbPct = 0;
              const emitProgress = () =>
                patchItem(item.clientId, {
                  progress: Math.min(99, Math.round(15 + (origPct * 0.7 + thumbPct * 0.3) * 0.84)),
                });

              await Promise.all([
                putBlobWithProgress(
                  signed.originalUploadUrl,
                  item.file,
                  item.file.type,
                  (pct) => {
                    origPct = pct;
                    emitProgress();
                  }
                ),
                putBlobWithProgress(
                  signed.thumbUploadUrl,
                  thumb.blob,
                  thumb.contentType,
                  (pct) => {
                    thumbPct = pct;
                    emitProgress();
                  }
                ),
              ]);

              patchItem(item.clientId, {
                status: "done",
                progress: 100,
                originalKey: signed.originalKey,
                thumbKey: signed.thumbKey,
                width: thumb.width,
                height: thumb.height,
              });

              succeeded.push({
                filename: item.file.name,
                originalKey: signed.originalKey,
                thumbKey: signed.thumbKey,
                contentType: item.file.type,
                sizeBytes: item.file.size,
                width: thumb.width,
                height: thumb.height,
              });
              completed = true;
              break;
            } catch (err) {
              lastError = err instanceof Error ? err.message : "Upload failed.";
              if (attempt < MAX_RETRY_ATTEMPTS) {
                await new Promise((resolve) => setTimeout(resolve, 600 * attempt));
              }
            }
          }

          if (!completed) {
            patchItem(item.clientId, { status: "error", error: lastError });
          }
        }
      }

      await Promise.all(
        Array.from({ length: Math.min(CONCURRENCY, queue.length) }, () => worker())
      );

      // Step 3: Commit metadata of succeeded uploads to DynamoDB `gvr-catalogue`
      if (succeeded.length > 0) {
        const commitRes = await fetch("/api/admin/uploads/commit", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            albumId,
            mode,
            targetDesignId: mode === "attach_to_design" ? targetDesignId : undefined,
            status: "published",
            setFirstAsAlbumCover: setFirstAsCover,
            images: succeeded,
          }),
        });
        const commitData = await commitRes.json();
        if (!commitRes.ok) {
          throw new Error(commitData.error || "Uploaded to S3, but failed to save metadata in DynamoDB.");
        }

        setGlobalMessage(
          `Successfully uploaded & saved ${succeeded.length} ${
            succeeded.length === 1 ? "image" : "images"
          } (original + WebP thumbnail).`
        );
        onCommitted();
      }
    } catch (err) {
      setGlobalError(err instanceof Error ? err.message : "Batch upload failed.");
    } finally {
      setIsRunning(false);
    }
  }

  const completedCount = items.filter((i) => i.status === "done").length;
  const failedCount = items.filter((i) => i.status === "error").length;
  const overallProgress =
    items.length === 0
      ? 0
      : Math.round(items.reduce((acc, i) => acc + i.progress, 0) / items.length);

  return (
    <div className="border border-[#C89D58]/70 bg-[#FAF4EB] p-5 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#DEC9A7] pb-4">
        <div>
          <h3 className="font-display text-2xl text-[#4A1219] font-medium">
            Bulk S3 Image Uploader
          </h3>
          <p className="text-xs text-[#6E5A52]">
            Direct browser-to-S3 presigned upload • Max {MAX_BATCH_UPLOAD_COUNT} images/batch • Concurrency {CONCURRENCY} • Auto WebP thumbnails + 3x retries
          </p>
        </div>
        <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7A5326] bg-[#EBDCC6] px-3 py-1.5">
          {items.length} / {MAX_BATCH_UPLOAD_COUNT} Selected
        </span>
      </div>

      {/* Mode Selection */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div className="space-y-1.5">
          <label className="uppercase tracking-[0.14em] font-semibold text-[#4A1219] block">
            Upload Mode
          </label>
          <select
            value={mode}
            onChange={(e) => setMode(e.target.value as typeof mode)}
            className="w-full border border-[#DEC9A7] bg-white px-3 py-2 text-[#2E1A18]"
          >
            <option value="design_per_image">Create 1 individual design per image</option>
            <option value="attach_to_design" disabled={existingDesigns.length === 0}>
              Attach all images to an existing design
            </option>
          </select>
        </div>

        {mode === "attach_to_design" ? (
          <div className="space-y-1.5">
            <label className="uppercase tracking-[0.14em] font-semibold text-[#4A1219] block">
              Target Design
            </label>
            <select
              value={targetDesignId}
              onChange={(e) => setTargetDesignId(e.target.value)}
              className="w-full border border-[#DEC9A7] bg-white px-3 py-2 text-[#2E1A18]"
            >
              {existingDesigns.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.title} ({d.designCode})
                </option>
              ))}
            </select>
          </div>
        ) : (
          <label className="flex items-center gap-2.5 pt-6 text-[#4E3632] cursor-pointer">
            <input
              type="checkbox"
              checked={setFirstAsCover}
              onChange={(e) => setSetFirstAsCover(e.target.checked)}
              className="accent-[#4A1219] h-4 w-4"
            />
            <span>Use first uploaded image as album cover</span>
          </label>
        )}
      </div>

      {/* Drop Zone */}
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          addFiles(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        className="border-2 border-dashed border-[#C89D58] bg-[#F4EADC] hover:bg-[#EBDCC6]/70 transition px-6 py-10 text-center cursor-pointer"
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/avif"
          className="hidden"
          onChange={(e) => addFiles(e.target.files)}
        />
        <UploadCloud className="h-9 w-9 mx-auto text-[#7A5326]" />
        <p className="mt-3 text-sm font-medium text-[#4A1219]">
          Drop up to {MAX_BATCH_UPLOAD_COUNT} jewellery images here or click to select
        </p>
        <p className="mt-1 text-[11px] text-[#6E5A52]">
          JPEG, PNG, WebP, or AVIF • Max 10 MB per image
        </p>
      </div>

      {/* Status Alerts */}
      {globalError && (
        <div className="border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-800 flex items-start gap-2">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{globalError}</span>
        </div>
      )}
      {globalMessage && (
        <div className="border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs text-emerald-900 flex items-start gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{globalMessage}</span>
        </div>
      )}

      {/* Overall Progress Bar */}
      {items.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-[#4E3632]">
            <span>
              Overall Progress: {overallProgress}% ({completedCount} done
              {failedCount > 0 ? `, ${failedCount} failed` : ""})
            </span>
            <div className="flex items-center gap-2">
              {failedCount > 0 && !isRunning && (
                <button
                  type="button"
                  onClick={() => runUpload(items.filter((i) => i.status === "error"))}
                  className="inline-flex items-center gap-1.5 border border-[#C89D58] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#4A1219] hover:bg-[#EBDCC6] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Retry Failed ({failedCount})
                </button>
              )}
              <button
                type="button"
                disabled={isRunning || items.every((i) => i.status === "done")}
                onClick={() => runUpload()}
                className="inline-flex items-center gap-2 bg-[#4A1219] px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FAF4EB] hover:bg-[#360C11] disabled:opacity-50 cursor-pointer"
              >
                {isRunning && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {isRunning ? "Uploading…" : "Start Batch Upload"}
              </button>
            </div>
          </div>
          <div className="h-2.5 w-full bg-[#EBDCC6] overflow-hidden">
            <div
              className="h-full bg-[#4A1219] transition-all duration-300"
              style={{ width: `${overallProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* File Queue Grid */}
      {items.length > 0 && (
        <div className="max-h-96 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pr-1">
          {items.map((item) => (
            <div
              key={item.clientId}
              className="border border-[#DEC9A7] bg-white p-2.5 flex gap-3 items-center"
            >
              <img
                src={item.previewUrl}
                alt={item.file.name}
                className="h-14 w-14 object-cover bg-[#F4EADC] shrink-0"
              />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-[#2E1A18] truncate">
                  {item.file.name}
                </p>
                <p className="text-[10px] text-[#6E5A52]">
                  {formatBytes(item.file.size)} •{" "}
                  <span className="uppercase">{item.status}</span>
                </p>
                <div className="mt-1.5 h-1.5 w-full bg-[#EBDCC6] overflow-hidden">
                  <div
                    className={`h-full transition-all ${
                      item.status === "error"
                        ? "bg-red-600"
                        : item.status === "done"
                          ? "bg-emerald-600"
                          : "bg-[#C89D58]"
                    }`}
                    style={{ width: `${item.progress}%` }}
                  />
                </div>
                {item.error && (
                  <p className="mt-1 text-[10px] text-red-700 truncate">{item.error}</p>
                )}
              </div>
              {!isRunning && (
                <button
                  type="button"
                  onClick={() => removeItem(item.clientId)}
                  aria-label="Remove file"
                  className="text-[#9A857B] hover:text-red-700 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

