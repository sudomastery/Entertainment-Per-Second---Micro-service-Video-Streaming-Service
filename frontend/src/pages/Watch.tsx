import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ThumbsUp, Share2, Download } from "lucide-react";
import { videoApi } from "@/api/videoApi";
import type { Video, Comment } from "@/types";
import VideoPlayer from "@/components/ui/VideoPlayer";
import Avatar from "@/components/ui/Avatar";
import { formatViews, timeAgo } from "@/utils/formatters";
import { useAuthStore } from "@/store/authStore";
import toast from "react-hot-toast";

const CDN_URL = import.meta.env.VITE_CDN_URL ?? "";

function resolveUrl(path: string | undefined | null) {
  if (!path) return undefined;
  return path.startsWith("http") ? path : `${CDN_URL}${path}`;
}

export default function Watch() {
  const { videoId } = useParams<{ videoId: string }>();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const [video, setVideo] = useState<Video | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentBody, setCommentBody] = useState("");
  const [liked, setLiked] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!videoId) return;
    setLoading(true);
    videoApi
      .getVideo(videoId)
      .then((v) => {
        setVideo(v);
        return Promise.all([
          videoApi.incrementView(videoId).catch(() => {}),
          videoApi.getComments(videoId),
        ]);
      })
      .then(([, commentRes]) => {
        if (commentRes) setComments(commentRes.items);
      })
      .catch(() => toast.error("Failed to load video"))
      .finally(() => setLoading(false));
  }, [videoId]);

  const handleLike = async () => {
    if (!isAuthenticated) {
      toast.error("Sign in to like videos");
      return;
    }
    try {
      if (liked) {
        await videoApi.unlikeVideo(videoId!);
      } else {
        await videoApi.likeVideo(videoId!);
      }
      setLiked((p) => !p);
    } catch {
      toast.error("Action failed");
    }
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentBody.trim()) return;
    try {
      const c = await videoApi.postComment(videoId!, commentBody.trim());
      setComments((p) => [c, ...p]);
      setCommentBody("");
    } catch {
      toast.error("Failed to post comment");
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="w-10 h-10 border-2 border-white/20 border-t-white/80 rounded-full animate-spin" />
      </div>
    );
  }

  if (!video) {
    return (
      <div className="flex justify-center items-center min-h-[60vh] text-white/50">
        Video not found
      </div>
    );
  }

  const streamSrc = resolveUrl(video.stream_url ?? video.hls_url);
  const poster = resolveUrl(video.thumbnail_url);

  return (
    <div className="flex flex-col lg:flex-row gap-6 px-4 py-4 max-w-[1400px] mx-auto">
      {/* Main column */}
      <div className="flex-1 min-w-0">
        {/* Player */}
        {streamSrc ? (
          <VideoPlayer src={streamSrc} poster={poster} autoPlay />
        ) : (
          <div className="aspect-video rounded-xl bg-surface-elevated flex items-center justify-center text-white/30">
            Processing…
          </div>
        )}

        {/* Title */}
        <h1 className="mt-4 text-lg font-semibold text-white leading-snug">
          {video.title}
        </h1>

        {/* Action bar */}
        <div className="flex items-center justify-between mt-3 flex-wrap gap-3">
          <div className="flex items-center gap-4 text-sm text-white/50">
            <span>{formatViews(video.view_count)}</span>
            <span>{timeAgo(video.created_at)}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleLike}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium transition ${
                liked
                  ? "bg-brand-red text-white"
                  : "bg-surface-elevated hover:bg-surface-hover text-white/80 hover:text-white"
              }`}
            >
              <ThumbsUp size={16} />
              {liked ? "Liked" : "Like"}
            </button>
            <button className="flex items-center gap-2 bg-surface-elevated hover:bg-surface-hover text-white/80 hover:text-white px-4 py-1.5 rounded-full text-sm font-medium transition">
              <Share2 size={16} />
              Share
            </button>
            <button className="icon-btn" aria-label="Download">
              <Download size={18} />
            </button>
          </div>
        </div>

        <hr className="border-white/[0.08] my-4" />

        {/* Channel info */}
        <div className="flex items-start gap-3">
          <Link to={`/channel/${video.channel_id}`}>
            <Avatar username={video.channel_name ?? "?"} size={40} />
          </Link>
          <div className="flex-1 min-w-0">
            <Link
              to={`/channel/${video.channel_id}`}
              className="text-sm font-semibold text-white hover:text-white/80"
            >
              {video.channel_name}
            </Link>

            {/* Description */}
            {video.description && (
              <div className="mt-2 bg-surface-elevated rounded-xl p-3">
                <p
                  className={`text-sm text-white/70 whitespace-pre-line leading-relaxed ${
                    expanded ? "" : "line-clamp-3"
                  }`}
                >
                  {video.description}
                </p>
                {video.description.length > 200 && (
                  <button
                    onClick={() => setExpanded((p) => !p)}
                    className="text-sm font-semibold text-white mt-1 hover:text-white/80"
                  >
                    {expanded ? "Show less" : "...more"}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        <hr className="border-white/[0.08] my-6" />

        {/* Comments */}
        <section>
          <h2 className="text-base font-semibold text-white mb-4">
            {comments.length} Comments
          </h2>

          {isAuthenticated && (
            <form onSubmit={handleComment} className="flex gap-3 mb-6">
              <Avatar username="me" size={36} />
              <div className="flex-1 flex flex-col gap-2">
                <input
                  value={commentBody}
                  onChange={(e) => setCommentBody(e.target.value)}
                  placeholder="Add a comment…"
                  className="bg-transparent border-b border-white/[0.2] focus:border-white pb-1 text-sm text-white placeholder-white/30 focus:outline-none w-full"
                />
                {commentBody && (
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setCommentBody("")}
                      className="text-sm text-white/50 hover:text-white px-3 py-1"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-1.5 rounded-full transition"
                    >
                      Comment
                    </button>
                  </div>
                )}
              </div>
            </form>
          )}

          <div className="flex flex-col gap-5">
            {comments.map((c) => (
              <div key={c.id} className="flex gap-3">
                <Avatar username={c.author_username ?? "?"} size={36} />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-white">
                      {c.author_username}
                    </span>
                    <span className="text-xs text-white/40">
                      {timeAgo(c.created_at)}
                    </span>
                  </div>
                  <p className="text-sm text-white/80 mt-0.5 leading-relaxed">
                    {c.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Side column — placeholder for recommendations */}
      <aside className="w-full lg:w-[380px] flex-shrink-0">
        <p className="text-white/30 text-sm text-center mt-8 lg:mt-0">
          Recommendations coming soon
        </p>
      </aside>
    </div>
  );
}
