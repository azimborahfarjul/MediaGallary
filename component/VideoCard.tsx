import React, { useCallback, useEffect, useState } from "react";
import { getCldImageUrl, getCldVideoUrl } from "next-cloudinary";
import { Download, Clock, FileDown, FileUp } from "lucide-react";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { filesize } from "filesize";
import type { Video } from "@/generated/prisma/client";
import Image from "next/image";

dayjs.extend(relativeTime);

interface VideoCardProps {
  video: Video;
  onDownload: (url: string, title: string) => void;
}

const VideoCard: React.FC<VideoCardProps> = ({ video, onDownload }) => {
  const [isHover, setIsHover] = useState(false);
  const [previewError, setPreviewError] = useState(false);

  const getThumbnailUrl = useCallback((publicId: string) => {
    return getCldImageUrl({
      src: publicId,
      width: 400,
      height: 225,
      crop: "fill",
      gravity: "auto",
      format: "jpg",
      quality: "auto",
      assetType: "video",
    });
  }, []);

  const getFullVideoUrl = useCallback((publicId: string) => {
    return getCldVideoUrl({
      src: publicId,
      width: 1920,
      height: 1000,
    });
  }, []);

  const getPreviewVideoUrl = useCallback((publicId: string) => {
    return getCldVideoUrl({
      src: publicId,
      width: 400,
      height: 225,
      crop: "fill",
      gravity: "auto",
      format: "mp4",
      quality: "auto",
    });
  }, []);

  const formatSize = useCallback((size: number) => {
    return filesize(size);
  }, []);

  const formatDuration = useCallback((seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.round(seconds % 60);
    // 👇 FIXED: Added the minutes to the return string!
    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
  }, []);

  const compressionPercentage = Math.round(
    (1 - Number(video.compressedSize) / Number(video.originalSize)) * 100,
  );

  useEffect(() => {
    setPreviewError(false);
  }, [isHover]);

  const handlePreviewError = () => {
    setPreviewError(true);
  };

  return (
    <div
      className="group relative flex flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-[0_2px_8px_rgba(32,42,35,0.04)] transition-shadow hover:shadow-[0_8px_24px_rgba(32,42,35,0.10)]"
      onMouseEnter={() => setIsHover(true)}
      onMouseLeave={() => setIsHover(false)}
    >
      {/* Media Section */}
      <figure className="relative m-0 aspect-video w-full overflow-hidden bg-surface-muted">
        {isHover && !previewError ? (
          <video
            src={getPreviewVideoUrl(video.publicId)}
            poster={getThumbnailUrl(video.publicId)}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            className="h-full w-full scale-105 object-cover transition-transform duration-700"
            onError={handlePreviewError}
          />
        ) : (
          <Image
            src={getThumbnailUrl(video.publicId)}
            alt={video.title}
            // 👇 FIXED: Replaced w-full h-full with fill and sizes
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
          />
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-70"></div>

        <div className="absolute bottom-3 right-3 z-10 flex items-center rounded-md border border-white/20 bg-black/65 px-2 py-1 text-xs font-medium text-white">
          <Clock size={12} className="mr-1.5 text-white/80" />
          {/* 👇 FIXED: Wrapped video.duration in Number() to satisfy TypeScript */}
          {formatDuration(Number(video.duration))}
        </div>
      </figure>

      <div className="z-10 flex flex-grow flex-col p-5">
        <h2 className="mb-1 line-clamp-1 text-base font-semibold text-ink transition-colors group-hover:text-accent">
          {video.title}
        </h2>
        <p className="mb-3 line-clamp-2 min-h-[2.5rem] text-sm text-muted">
          {video.description || "No description provided."}
        </p>

        <p className="mb-4 flex items-center text-xs text-faint">
          <Clock size={12} className="mr-1.5" />
          Uploaded {dayjs(video.createdAt).fromNow()}
        </p>

        <div className="mb-5 grid grid-cols-2 gap-2.5 text-xs">
          <div className="flex items-center gap-2 rounded-lg border border-line bg-surface-subtle p-2.5">
            <div className="rounded-md bg-surface-muted p-1.5 text-muted">
              <FileUp size={16} />
            </div>
            <div className="flex flex-col">
              <span className="font-medium text-muted">Original</span>
              <span className="text-muted">
                {formatSize(Number(video.originalSize))}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-lg border border-line bg-accent-subtle p-2.5">
            <div className="rounded-md bg-accent-soft p-1.5 text-accent">
              <FileDown size={16} />
            </div>
            <div className="flex flex-col">
              <span className="font-medium text-accent">Compressed</span>
              <span className="text-muted">
                {formatSize(Number(video.compressedSize))}
              </span>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="mt-auto flex items-center justify-between border-t border-line pt-4">
          <div className="text-xs font-medium text-muted">
            Storage saved{" "}
            <span className="ml-1 text-sm font-semibold text-accent">
              {compressionPercentage}%
            </span>
          </div>

          <button
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-accent text-white transition hover:bg-accent-hover"
            onClick={() =>
              onDownload(getFullVideoUrl(video.publicId), video.title)
            }
            title="Download Video"
          >
            <Download size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default VideoCard;
