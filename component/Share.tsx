"use client";

import { type ChangeEvent, useEffect, useRef, useState } from "react";
import { CldImage } from "next-cloudinary";
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Download,
  Eye,
  Image as ImageIcon,
  LoaderCircle,
} from "lucide-react";

const socialFormats = {
  "Instagram Square (1:1)": { width: 1080, height: 1080, aspectRatio: "1:1" },
  "Instagram Portrait (4:5)": { width: 1080, height: 1350, aspectRatio: "4:5" },
  "Instagram Landscape (1.91:1)": { width: 1080, height: 566, aspectRatio: "191:100" },
  "Instagram Story/Reel (9:16)": { width: 1080, height: 1920, aspectRatio: "9:16" },
  "TikTok Video (9:16)": { width: 1080, height: 1920, aspectRatio: "9:16" },
  "YouTube Standard/HD (16:9)": { width: 1920, height: 1080, aspectRatio: "16:9" },
  "YouTube 4K (16:9)": { width: 3840, height: 2160, aspectRatio: "16:9" },
  "YouTube Short (9:16)": { width: 1080, height: 1920, aspectRatio: "9:16" },
  "Facebook Shared Image (1.91:1)": { width: 1200, height: 630, aspectRatio: "191:100" },
  "Facebook Cover Photo (16:9)": { width: 820, height: 312, aspectRatio: "16:9" },
  "Twitter/X Landscape (16:9)": { width: 1200, height: 675, aspectRatio: "16:9" },
  "Twitter/X Portrait (4:5)": { width: 1080, height: 1350, aspectRatio: "4:5" },
  "LinkedIn Shared Image (1.91:1)": { width: 1200, height: 627, aspectRatio: "191:100" },
  "Pinterest Standard Pin (2:3)": { width: 1000, height: 1500, aspectRatio: "2:3" },
  "Standard Cinema/Widescreen (21:9)": { width: 2560, height: 1080, aspectRatio: "21:9" },
};

type SocialFormat = keyof typeof socialFormats;

export default function Share() {
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [selectedFormat, setSelectedFormat] =
    useState<SocialFormat>("Instagram Square (1:1)");
  const [previewVisible, setPreviewVisible] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isTransforming, setIsTransforming] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (uploadedImage && previewVisible) setIsTransforming(true);
  }, [selectedFormat, uploadedImage, previewVisible]);

  const handleFileUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;

    setError(null);
    setPreviewVisible(false);
    setIsTransforming(false);
    if (!file.type.startsWith("image/")) {
      setError("Choose an image file to continue.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("Choose an image that is 10 MB or smaller.");
      return;
    }

    setIsUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("/api/image-upload", {
        method: "POST",
        body: formData,
      });
      if (!response.ok) {
        const result = await response.json().catch(() => null);
        throw new Error(result?.error || "The image could not be uploaded.");
      }

      const data = await response.json();
      setFileName(file.name);
      setUploadedImage(data.publicId);
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "The image could not be uploaded. Please try again.",
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handlePreview = () => {
    if (!uploadedImage || previewVisible) return;
    setError(null);
    setPreviewVisible(true);
    setIsTransforming(true);
  };

  const handleDownload = async () => {
    const imageUrl = imageRef.current?.src;
    if (!imageUrl) return;

    setError(null);
    setIsDownloading(true);
    let objectUrl: string | null = null;

    try {
      const response = await fetch(imageUrl);
      if (!response.ok) throw new Error("The image could not be downloaded.");

      objectUrl = URL.createObjectURL(await response.blob());
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download =
        selectedFormat.replace(/[^a-z0-9]+/gi, "-").toLowerCase() + ".png";
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch {
      setError("The image could not be downloaded. Please try again.");
    } finally {
      if (objectUrl) window.setTimeout(() => URL.revokeObjectURL(objectUrl!), 1000);
      setIsDownloading(false);
    }
  };

  const currentFormat = socialFormats[selectedFormat];

  return (
    <div className="min-h-screen bg-canvas px-6 py-8 text-ink sm:px-8 sm:py-10 xl:px-10">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 border-b border-line pb-6">
          <h1 className="text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">
            Social Share
          </h1>
          <p className="mt-2 text-sm text-muted sm:text-base">
            Upload an image and choose a format to share it.
          </p>
        </header>

        <div className="grid items-stretch gap-5 lg:grid-cols-[minmax(390px,0.78fr)_minmax(0,1fr)]">
          <div className="flex flex-col gap-5">
            <section className="rounded-xl border border-line bg-surface p-5 shadow-sm sm:p-6">
              <h2 className="mb-4 text-lg font-semibold text-ink">Upload Image</h2>
              <input
                id="social-image-upload"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFileUpload}
                disabled={isUploading}
                className="block h-12 w-full cursor-pointer overflow-hidden rounded-lg border border-line-strong bg-surface-subtle text-sm text-muted file:mr-3 file:h-12 file:cursor-pointer file:border-0 file:border-r file:border-line-strong file:bg-surface-muted file:px-3.5 file:text-sm file:font-medium file:text-ink hover:file:bg-surface-muted disabled:cursor-wait"
              />
              <p className="mt-3 text-xs text-muted">JPG, PNG or WEBP (up to 10 MB)</p>

              {isUploading && (
                <div className="mt-4 flex items-center gap-2 text-sm text-muted">
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                  Uploading image...
                </div>
              )}
              {fileName && uploadedImage && !isUploading && (
                <div className="mt-4 flex min-w-0 items-center gap-2 text-xs text-muted">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-accent" />
                  <span className="truncate">{fileName}</span>
                </div>
              )}
              {error && (
                <div
                  role="alert"
                  className="mt-4 flex items-start gap-2 rounded-lg border border-danger-line bg-danger-bg px-3 py-2.5 text-xs leading-5 text-danger-text"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}
            </section>

            <section className="rounded-xl border border-line bg-surface p-5 shadow-sm sm:p-6">
              <h2 className="mb-4 text-lg font-semibold text-ink">Select Format</h2>
              <label className="relative flex items-center">
                <ImageIcon className="pointer-events-none absolute left-3.5 h-5 w-5 text-muted" />
                <select
                  className="h-12 w-full appearance-none rounded-lg border border-line-strong bg-surface-subtle pl-11 pr-10 text-sm text-ink outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20"
                  value={selectedFormat}
                  onChange={(event) =>
                    setSelectedFormat(event.target.value as SocialFormat)
                  }
                >
                  {Object.keys(socialFormats).map((format) => (
                    <option key={format} value={format}>
                      {format}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3.5 h-4 w-4 text-muted" />
              </label>
              <button
                type="button"
                onClick={handlePreview}
                disabled={!uploadedImage || isUploading || isTransforming || previewVisible}
                className="mt-5 inline-flex h-12 items-center gap-2 rounded-lg bg-accent px-6 text-sm font-medium text-white transition hover:bg-accent-hover disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-faint"
              >
                {isTransforming ? (
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
                {isTransforming
                  ? "Preparing..."
                  : previewVisible
                    ? "Preview ready"
                    : "Preview"}
              </button>
            </section>
          </div>

          <section className="flex min-h-[450px] flex-col rounded-xl border border-line bg-surface p-4 shadow-sm sm:min-h-[560px] sm:p-5">
            <div className="relative flex flex-1 items-center justify-center overflow-hidden rounded-lg border border-dashed border-line-strong bg-surface-subtle p-5">
              {previewVisible && uploadedImage ? (
                <>
                  {isTransforming && (
                    <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-surface-subtle/90 text-sm text-muted">
                      <LoaderCircle className="h-5 w-5 animate-spin text-accent" />
                      Preparing preview...
                    </div>
                  )}
                  <CldImage
                    width={currentFormat.width}
                    height={currentFormat.height}
                    src={uploadedImage}
                    sizes="(max-width: 1024px) 90vw, 60vw"
                    alt={"Preview for " + selectedFormat}
                    crop="fill"
                    aspectRatio={currentFormat.aspectRatio}
                    gravity="auto"
                    ref={imageRef}
                    onLoad={() => setIsTransforming(false)}
                    onError={() => {
                      setIsTransforming(false);
                      setError("The preview could not be loaded. Try another format.");
                    }}
                    className="relative z-0 max-h-[58vh] max-w-full rounded-md object-contain"
                  />
                </>
              ) : (
                <div className="max-w-xs text-center">
                  <ImageIcon className="mx-auto h-10 w-10 text-faint" strokeWidth={1.6} />
                  <p className="mt-5 text-sm text-muted">Your preview will appear here</p>
                </div>
              )}
            </div>
            <div className="flex flex-col justify-between gap-3 px-1 pt-4 sm:flex-row sm:items-center">
              <p className="text-xs text-muted">
                {currentFormat.width} x {currentFormat.height}px
              </p>
              {previewVisible && (
                <button
                  type="button"
                  onClick={handleDownload}
                  disabled={isTransforming || isDownloading}
                  className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-lg border border-line-strong px-4 text-sm font-medium text-ink transition hover:bg-surface-muted disabled:cursor-not-allowed disabled:text-faint sm:self-auto"
                >
                  {isDownloading ? (
                    <LoaderCircle className="h-4 w-4 animate-spin" />
                  ) : (
                    <Download className="h-4 w-4" />
                  )}
                  {isDownloading ? "Saving..." : "Download"}
                </button>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
