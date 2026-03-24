// ─── Auth ────────────────────────────────────────────────────────────────────
// Field names match FastAPI / Python snake_case JSON responses.

export interface User {
  id: string;
  username: string;
  email: string;
  avatar_url: string | null;
  channel_id: string | null;
  bio: string | null;
  created_at: string;
}

export interface AuthTokens {
  access_token: string;
  token_type: string;
}

// ─── Video ───────────────────────────────────────────────────────────────────

export type VideoStatus = "pending" | "processing" | "ready" | "failed";

export interface Video {
  id: string;
  title: string;
  description: string;
  /** HLS master playlist URL (relative or absolute). */
  hls_url: string | null;
  /** Optional direct MP4/WebM stream URL. */
  stream_url: string | null;
  thumbnail_url: string | null;
  /** Duration in seconds. */
  duration_seconds: number | null;
  view_count: number;
  like_count: number;
  status: VideoStatus;
  channel_id: string;
  channel_name: string | null;
  created_at: string;
}

export interface VideoListItem {
  id: string;
  title: string;
  thumbnail_url: string | null;
  duration_seconds: number | null;
  view_count: number;
  channel_id: string;
  channel_name: string | null;
  created_at: string;
}

// ─── Channel ─────────────────────────────────────────────────────────────────

export interface Channel {
  id: string;
  name: string;
  description: string;
  avatar_url: string | null;
  banner_url: string | null;
  subscriber_count: number;
  video_count: number;
  created_at: string;
}

// ─── Comment ─────────────────────────────────────────────────────────────────

export interface Comment {
  id: string;
  body: string;
  like_count: number;
  author_username: string | null;
  author_avatar_url: string | null;
  created_at: string;
}

// ─── API Helpers ─────────────────────────────────────────────────────────────

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  /** Total number of pages. */
  pages: number;
  limit: number;
}

export interface ApiError {
  detail: string;
  code?: string;
}
