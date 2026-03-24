import { api } from "./client";
import type { Video, VideoListItem, Comment, PaginatedResponse } from "@/types";

export interface UploadUrlResponse {
  videoId: string;
  uploadUrl: string;
}

export interface CreateVideoPayload {
  title: string;
  description: string;
}

export const videoApi = {
  // ── Feed & Discovery ─────────────────────────────────────────────────────

  getFeed: (page = 1, limit = 20) =>
    api.get<PaginatedResponse<VideoListItem>>(
      `/api/v1/videos?page=${page}&limit=${limit}`
    ),

  search: (q: string, page = 1) =>
    api.get<PaginatedResponse<VideoListItem>>(
      `/api/v1/videos/search?q=${encodeURIComponent(q)}&page=${page}`
    ),

  getChannelVideos: (channelId: string, page = 1) =>
    api.get<PaginatedResponse<VideoListItem>>(
      `/api/v1/channels/${channelId}/videos?page=${page}`
    ),

  // ── Single Video ──────────────────────────────────────────────────────────

  getVideo: (id: string) =>
    api.get<Video>(`/api/v1/videos/${id}`),

  incrementView: (id: string) =>
    api.post<void>(`/api/v1/videos/${id}/view`),

  likeVideo: (id: string) =>
    api.post<void>(`/api/v1/videos/${id}/like`),

  unlikeVideo: (id: string) =>
    api.delete<void>(`/api/v1/videos/${id}/like`),

  // ── Upload ────────────────────────────────────────────────────────────────

  getUploadUrl: (filename: string, contentType: string) =>
    api.post<UploadUrlResponse>("/api/v1/videos/upload-url", {
      filename,
      contentType,
    }),

  confirmUpload: (videoId: string, metadata: CreateVideoPayload) =>
    api.post<Video>(`/api/v1/videos/${videoId}/confirm`, metadata),

  // ── Comments ──────────────────────────────────────────────────────────────

  getComments: (videoId: string, page = 1) =>
    api.get<PaginatedResponse<Comment>>(
      `/api/v1/videos/${videoId}/comments?page=${page}`
    ),

  postComment: (videoId: string, body: string) =>
    api.post<Comment>(`/api/v1/videos/${videoId}/comments`, { body }),

  deleteComment: (videoId: string, commentId: string) =>
    api.delete<void>(`/api/v1/videos/${videoId}/comments/${commentId}`),
};
