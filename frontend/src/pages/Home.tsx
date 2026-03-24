import { useEffect, useState, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { videoApi } from "@/api/videoApi";
import type { VideoListItem } from "@/types";
import VideoCard from "@/components/ui/VideoCard";
import SkeletonCard from "@/components/ui/SkeletonCard";
import toast from "react-hot-toast";

const CHIPS = [
  "All",
  "Gaming",
  "Music",
  "Live",
  "Tech",
  "Science",
  "News",
  "Cooking",
  "Sports",
  "Anime",
] as const;

const SKELETONS = Array.from({ length: 12 });

export default function Home() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q") ?? "";

  const [videos, setVideos] = useState<VideoListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [chip, setChip] = useState<string>("All");

  const load = useCallback(
    async (reset = false) => {
      setLoading(true);
      try {
        const nextPage = reset ? 1 : page;
        const res = query
          ? await videoApi.search(query, nextPage)
          : await videoApi.getFeed(nextPage);

        setVideos((prev) => (reset ? res.items : [...prev, ...res.items]));
        setHasMore(res.page < res.pages);
        if (!reset) setPage((p) => p + 1);
        else setPage(2);
      } catch {
        toast.error("Failed to load videos");
      } finally {
        setLoading(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [query, page]
  );

  // Reset when query or chip changes
  useEffect(() => {
    setVideos([]);
    setPage(1);
    setHasMore(true);
    load(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, chip]);

  return (
    <div className="px-4 py-4 max-w-[1800px] mx-auto">
      {/* Category chips */}
      <div className="flex gap-2 overflow-x-auto pb-3 scrollbar-none mb-6">
        {CHIPS.map((c) => (
          <button
            key={c}
            onClick={() => setChip(c)}
            className={chip === c ? "chip chip-active" : "chip"}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Video grid */}
      <div className="video-grid">
        {loading && videos.length === 0
          ? SKELETONS.map((_, i) => <SkeletonCard key={i} />)
          : videos.map((v) => <VideoCard key={v.id} video={v} />)}
      </div>

      {/* Load more */}
      {hasMore && !loading && (
        <div className="flex justify-center mt-10">
          <button
            onClick={() => load(false)}
            className="bg-surface-elevated hover:bg-surface-hover text-white/80 hover:text-white font-medium px-8 py-2.5 rounded-full transition"
          >
            Load more
          </button>
        </div>
      )}

      {/* Loading more spinner */}
      {loading && videos.length > 0 && (
        <div className="flex justify-center mt-10">
          <div className="w-8 h-8 border-2 border-white/20 border-t-white/80 rounded-full animate-spin" />
        </div>
      )}

      {/* Empty state */}
      {!loading && videos.length === 0 && (
        <p className="text-center text-white/40 mt-20 text-lg">
          {query ? `No results for "${query}"` : "No videos yet — be the first to upload!"}
        </p>
      )}
    </div>
  );
}
