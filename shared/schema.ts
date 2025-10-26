import { z } from "zod";

// RSS Feed Generation Request
export const generateFeedSchema = z.object({
  pageUrl: z.string().url("Please enter a valid URL"),
  pageId: z.string().optional(),
});

export type GenerateFeedRequest = z.infer<typeof generateFeedSchema>;

// RSS Feed Response
export const rssFeedResponseSchema = z.object({
  feedUrl: z.string().url(),
  pageTitle: z.string(),
  pageId: z.string(),
  postsCount: z.number(),
});

export type RssFeedResponse = z.infer<typeof rssFeedResponseSchema>;

// Facebook Post (for internal use)
export interface FacebookPost {
  id: string;
  message?: string;
  created_time: string;
  permalink_url?: string;
  full_picture?: string;
}

// Cache Entry
export interface CacheEntry {
  feedXml: string;
  timestamp: number;
  pageTitle: string;
  postsCount: number;
}
