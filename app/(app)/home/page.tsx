"use client";
import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import VideoCard from "@/component/VideoCard";
import { Video } from "@/types";
import Link from "next/link";
import { AlertCircle, ArrowUpFromLine, Clapperboard } from "lucide-react";

function Home() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchVideos = useCallback(async () => {
    try {
      const response = await axios.get("/api/videos");
      if (Array.isArray(response.data)) {
        setVideos(response.data);
      } else {
        throw new Error(" Unexpected response format");
      }
    } catch (error) {
      console.log(error);
      setError("Failed to fetch videos");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchVideos();
  }, [fetchVideos]);

  const handleDownload = useCallback((url: string, title: string) => {
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `${title}.mp4`);
    link.setAttribute("target", "_blank");
    link.setAttribute("rel", "noreferrer");
    document.body.appendChild(link);
    link.click();
    link.remove();
  }, []);

  return (
    <div className="mx-auto max-w-7xl">
      <header className="mb-7 flex flex-col justify-between gap-4 border-b border-line pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
            Media library
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-ink">
            My videos
          </h1>
          <p className="mt-2 text-sm text-muted">
            Your uploaded videos, all in one place.
          </p>
        </div>
        <Link
          href="/video-upload"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-accent px-4 text-sm font-medium text-white transition hover:bg-accent-hover"
        >
          <ArrowUpFromLine className="h-4 w-4" />
          Upload video
        </Link>
      </header>

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3" aria-label="Loading videos">
          {[0, 1, 2].map((item) => (
            <div key={item} className="overflow-hidden rounded-xl border border-line bg-surface">
              <div className="aspect-video animate-pulse bg-surface-muted" />
              <div className="space-y-3 p-5">
                <div className="h-4 w-2/3 animate-pulse rounded bg-surface-muted" />
                <div className="h-3 w-full animate-pulse rounded bg-surface-subtle" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-surface-subtle" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div role="alert" className="flex items-center gap-3 rounded-xl border border-danger-line bg-danger-bg p-5 text-sm text-danger-text">
          <AlertCircle className="h-5 w-5 shrink-0" />
          {error}
        </div>
      ) : videos.length === 0 ? (
        <div className="rounded-xl border border-line bg-surface px-6 py-16 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-surface-muted text-muted">
            <Clapperboard className="h-5 w-5" />
          </span>
          <h2 className="mt-4 text-base font-semibold text-ink">No videos yet</h2>
          <p className="mt-1 text-sm text-faint">
            Upload your first video and it'll show up here.
          </p>
          <Link
            href="/video-upload"
            className="mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-line-strong px-4 text-sm font-medium text-accent transition hover:bg-accent-subtle"
          >
            <ArrowUpFromLine className="h-4 w-4" />
            Upload a video
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {videos.map((video) => (
            <VideoCard
              key={video.id}
              video={video}
              onDownload={handleDownload}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default Home;
