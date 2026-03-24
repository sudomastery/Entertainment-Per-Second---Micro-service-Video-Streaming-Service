import { Link } from "react-router-dom";
import type { VideoListItem } from "@/types";
import { formatViews, formatDuration, timeAgo } from "@/utils/formatters";
import Avatar from "./Avatar";

interface Props {
  video: VideoListItem;
}

const CDN_URL = import.meta.env.VITE_CDN_URL ?? "";

function thumbnailUrl(video: VideoListItem) {
  if (video.thumbnail_url) {
    return video.thumbnail_url.startsWith("http")
      ? video.thumbnail_url
      : `${CDN_URL}${video.thumbnail_url}`;
  }
  return null;
}

export default function VideoCard({ video }: Props) {
  const thumb = thumbnailUrl(video);

  return (
    <article className="group flex flex-col gap-3">
      {/* Thumbnail */}
      <Link to={`/watch/${video.id}`} className="relative block aspect-video overflow-hidden rounded-xl bg-surface-elevated">
        {thumb ? (
          <img
            src={thumb}
            alt={video.title}
            className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-white/20 text-xs">
            No thumbnail
          </div>
        )}
        {video.duration_seconds != null && (
          <span className="absolute bottom-1.5 right-1.5 bg-black/80 text-white text-xs font-medium px-1.5 py-0.5 rounded">
            {formatDuration(video.duration_seconds)}
          </span>
        )}
      </Link>

      {/* Meta */}
      <div className="flex gap-3">
        <Link to={`/channel/${video.channel_id}`} className="flex-shrink-0 mt-0.5">
          <Avatar username={video.channel_name ?? "?"} size={36} />
        </Link>
        <div className="min-w-0">
          <Link
            to={`/watch/${video.id}`}
            className="block text-sm font-medium text-white leading-snug line-clamp-2 hover:text-white/90"
          >
            {video.title}
          </Link>
          <Link
            to={`/channel/${video.channel_id}`}
            className="block text-xs text-white/50 hover:text-white/70 mt-0.5"
          >
            {video.channel_name}
          </Link>
          <p className="text-xs text-white/50 mt-0.5">
            {formatViews(video.view_count)} · {timeAgo(video.created_at)}
          </p>
        </div>
      </div>
    </article>
  );
}
