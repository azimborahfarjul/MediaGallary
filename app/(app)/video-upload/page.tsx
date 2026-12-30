"use client";

import { type FormEvent, useRef, useState } from "react";
import axios from "axios";
import { AlertCircle, CheckCircle2, FileVideo2, LoaderCircle, Upload } from "lucide-react";

const maxFileSize = 70 * 1024 * 1024;

export default function VideoUpload() {
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!file) return;

    setErrorMsg(null);
    setSuccessMsg(null);
    if (file.size > maxFileSize) {
      setErrorMsg("That file is larger than 70 MB. Choose a smaller video.");
      return;
    }

    setIsUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("title", title);
    formData.append("description", description);
    formData.append("OriginalSize", file.size.toString());

    try {
      await axios.post("/api/video-upload", formData);
      setSuccessMsg("Video uploaded. It's ready in your library.");
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      setTitle("");
      setDescription("");
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        setErrorMsg(error.response.data.error || "The video could not be uploaded.");
      } else {
        setErrorMsg("The video could not be uploaded. Please try again.");
      }
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <header className="mb-7 border-b border-line pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
          Media library
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-ink">
          Upload a video
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Add a video to your library so it's ready when you need it.
        </p>
      </header>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-2xl border border-line bg-surface p-5 shadow-[0_2px_8px_rgba(32,42,35,0.035)] sm:p-7"
      >
        <div>
          <label htmlFor="video-title" className="mb-2 block text-sm font-medium text-ink">
            Title
          </label>
          <input
            id="video-title"
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Give this video a name"
            className="h-11 w-full rounded-lg border border-line-strong bg-surface px-3.5 text-sm text-ink outline-none placeholder:text-faint focus:border-accent focus:ring-2 focus:ring-accent/20"
            required
          />
        </div>

        <div>
          <label htmlFor="video-description" className="mb-2 block text-sm font-medium text-ink">
            Description <span className="font-normal text-muted">- optional</span>
          </label>
          <textarea
            id="video-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Add a note about this video"
            rows={4}
            className="w-full resize-y rounded-lg border border-line-strong bg-surface px-3.5 py-3 text-sm text-ink outline-none placeholder:text-faint focus:border-accent focus:ring-2 focus:ring-accent/20"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-ink">Video file</label>
          <label
            htmlFor="video-file"
            className="flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-line-strong bg-surface-subtle px-5 text-center transition hover:border-accent hover:bg-accent-subtle focus-within:ring-2 focus-within:ring-accent/30"
          >
            <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-surface text-accent shadow-sm">
              {file ? (
                <CheckCircle2 className="h-5 w-5" strokeWidth={1.8} />
              ) : (
                <Upload className="h-5 w-5" strokeWidth={1.8} />
              )}
            </span>
            <span className="max-w-full truncate text-sm font-medium text-ink">
              {file ? file.name : "Choose a video from your device"}
            </span>
            <span className="mt-1.5 text-xs text-faint">
              MP4, WebM or Ogg - Up to 70 MB
            </span>
            <input
              id="video-file"
              ref={fileInputRef}
              type="file"
              accept="video/*"
              onChange={(event) => {
                setFile(event.target.files?.[0] || null);
                setErrorMsg(null);
                setSuccessMsg(null);
              }}
              className="sr-only"
              required
            />
          </label>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-danger-line bg-danger-bg px-3.5 py-3 text-sm text-danger-text"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div
            role="status"
            className="flex items-start gap-2 rounded-lg border border-success-line bg-success-bg px-3.5 py-3 text-sm text-success-text"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <div className="flex flex-col justify-between gap-4 border-t border-line pt-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2 text-xs text-faint">
            <FileVideo2 className="h-4 w-4" />
            Your upload will appear in My Videos.
          </div>
          <button
            type="submit"
            disabled={isUploading || !file}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-accent px-5 text-sm font-medium text-white transition hover:bg-accent-hover disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-faint"
          >
            {isUploading ? (
              <>
                <LoaderCircle className="h-4 w-4 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Upload className="h-4 w-4" />
                Upload video
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
