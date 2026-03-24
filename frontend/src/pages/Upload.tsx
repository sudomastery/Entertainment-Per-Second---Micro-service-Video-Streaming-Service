import { useState, useRef } from "react";
import { UploadCloud, CheckCircle, AlertCircle } from "lucide-react";
import { videoApi } from "@/api/videoApi";
import { formatBytes } from "@/utils/formatters";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

type Stage = "select" | "meta" | "uploading" | "done" | "error";

export default function Upload() {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [stage, setStage] = useState<Stage>("select");
  const [progress, setProgress] = useState(0);
  const [videoId, setVideoId] = useState("");
  const [form, setForm] = useState({ title: "", description: "" });

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const f = e.dataTransfer.files[0];
    if (f && f.type.startsWith("video/")) pickFile(f);
    else toast.error("Please drop a video file");
  };

  const pickFile = (f: File) => {
    setFile(f);
    setForm((p) => ({ ...p, title: f.name.replace(/\.[^/.]+$/, "") }));
    setStage("meta");
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    setStage("uploading");
    setProgress(0);

    try {
      // 1 — get presigned URL
      const { videoId: vid, uploadUrl } = await videoApi.getUploadUrl(
        file.name,
        file.type
      );
      setVideoId(vid);

      // 2 — PUT to object storage with progress tracking
      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("PUT", uploadUrl, true);
        xhr.setRequestHeader("Content-Type", file.type);

        xhr.upload.onprogress = (ev) => {
          if (ev.lengthComputable) {
            setProgress(Math.round((ev.loaded / ev.total) * 100));
          }
        };

        xhr.onload = () =>
          xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(xhr.statusText);
        xhr.onerror = () => reject("Network error");
        xhr.send(file);
      });

      // 3 — confirm & save metadata
      await videoApi.confirmUpload(vid, {
        title: form.title,
        description: form.description,
      });

      setStage("done");
    } catch (err) {
      console.error(err);
      toast.error("Upload failed");
      setStage("error");
    }
  };

  // ── UI states ────────────────────────────────────────────────────────────

  if (stage === "done") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 px-4 text-center">
        <CheckCircle size={64} className="text-green-500" />
        <h2 className="text-2xl font-bold text-white">Upload complete!</h2>
        <p className="text-white/50">
          Your video is being processed. It will be available shortly.
        </p>
        <div className="flex gap-3">
          <button
            onClick={() => navigate(`/watch/${videoId}`)}
            className="bg-brand-red hover:bg-red-700 text-white font-semibold px-6 py-2.5 rounded-full transition"
          >
            View video
          </button>
          <button
            onClick={() => {
              setFile(null);
              setStage("select");
              setProgress(0);
            }}
            className="bg-surface-elevated hover:bg-surface-hover text-white/80 hover:text-white font-medium px-6 py-2.5 rounded-full transition"
          >
            Upload another
          </button>
        </div>
      </div>
    );
  }

  if (stage === "error") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 px-4 text-center">
        <AlertCircle size={64} className="text-red-500" />
        <h2 className="text-2xl font-bold text-white">Upload failed</h2>
        <button
          onClick={() => setStage("meta")}
          className="bg-brand-red hover:bg-red-700 text-white font-semibold px-6 py-2.5 rounded-full transition"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold text-white mb-8">Upload video</h1>

      {stage === "select" && (
        <div
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          onClick={() => inputRef.current?.click()}
          className="flex flex-col items-center justify-center border-2 border-dashed border-white/[0.15] hover:border-white/30 rounded-2xl p-16 cursor-pointer transition group"
        >
          <UploadCloud
            size={56}
            className="text-white/30 group-hover:text-white/50 transition mb-4"
          />
          <p className="text-white/70 font-medium">
            Drag and drop a video file, or{" "}
            <span className="text-blue-400 underline">browse</span>
          </p>
          <p className="text-white/30 text-sm mt-1">
            MP4, WebM, MKV — up to 10 GB
          </p>
          <input
            ref={inputRef}
            type="file"
            accept="video/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) pickFile(f);
            }}
          />
        </div>
      )}

      {(stage === "meta" || stage === "uploading") && file && (
        <form onSubmit={handleUpload} className="flex flex-col gap-5">
          {/* File summary */}
          <div className="flex items-center gap-3 bg-surface-elevated rounded-xl p-4">
            <UploadCloud size={28} className="text-white/40" />
            <div className="min-w-0">
              <p className="text-sm text-white truncate">{file.name}</p>
              <p className="text-xs text-white/40">{formatBytes(file.size)}</p>
            </div>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs text-white/50 font-medium">Title *</span>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              required
              disabled={stage === "uploading"}
              className="bg-surface border border-white/[0.12] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500 disabled:opacity-60"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs text-white/50 font-medium">Description</span>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={4}
              disabled={stage === "uploading"}
              className="bg-surface border border-white/[0.12] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500 resize-none disabled:opacity-60"
            />
          </label>

          {/* Progress bar */}
          {stage === "uploading" && (
            <div>
              <div className="flex justify-between text-xs text-white/50 mb-1">
                <span>Uploading…</span>
                <span>{progress}%</span>
              </div>
              <div className="w-full bg-surface-elevated rounded-full h-2 overflow-hidden">
                <div
                  className="bg-brand-red h-2 rounded-full transition-all duration-200"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => { setFile(null); setStage("select"); }}
              disabled={stage === "uploading"}
              className="flex-1 bg-surface-elevated hover:bg-surface-hover disabled:opacity-60 text-white/80 hover:text-white font-medium py-2.5 rounded-lg transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={stage === "uploading"}
              className="flex-1 bg-brand-red hover:bg-red-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold py-2.5 rounded-lg transition"
            >
              {stage === "uploading" ? "Uploading…" : "Upload"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
