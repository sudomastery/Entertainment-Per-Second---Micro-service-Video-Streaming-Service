import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { videoApi } from "@/api/videoApi";
import { userApi } from "@/api/userApi";
import type { User, VideoListItem } from "@/types";
import VideoCard from "@/components/ui/VideoCard";
import SkeletonCard from "@/components/ui/SkeletonCard";
import Avatar from "@/components/ui/Avatar";
import toast from "react-hot-toast";

const SKELETONS = Array.from({ length: 8 });

export default function Channel() {
  const { channelId } = useParams<{ channelId: string }>();
  const [user, setUser] = useState<User | null>(null);
  const [videos, setVideos] = useState<VideoListItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!channelId) return;
    setLoading(true);

    Promise.all([
      userApi.getUser(channelId),
      videoApi.getChannelVideos(channelId),
    ])
      .then(([u, vRes]) => {
        setUser(u);
        setVideos(vRes.items);
      })
      .catch(() => toast.error("Failed to load channel"))
      .finally(() => setLoading(false));
  }, [channelId]);

  return (
    <div className="max-w-[1400px] mx-auto px-4">
      {/* Channel header */}
      <div className="flex items-center gap-5 py-8 border-b border-white/[0.08] mb-8">
        <Avatar
          username={user?.username ?? ""}
          avatarUrl={user?.avatar_url}
          size={80}
        />
        <div>
          <h1 className="text-2xl font-bold text-white">
            {user?.username ?? "Channel"}
          </h1>
          {user?.bio && (
            <p className="text-sm text-white/50 mt-1 max-w-xl line-clamp-2">
              {user.bio}
            </p>
          )}
        </div>
      </div>

      {/* Videos grid */}
      {loading ? (
        <div className="video-grid">
          {SKELETONS.map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : videos.length ? (
        <div className="video-grid">
          {videos.map((v) => (
            <VideoCard key={v.id} video={v} />
          ))}
        </div>
      ) : (
        <p className="text-center text-white/40 mt-20 text-lg">
          No videos yet
        </p>
      )}
    </div>
  );
}
