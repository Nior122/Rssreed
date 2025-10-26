import type { Express } from "express";
import { createServer, type Server } from "http";
import { Feed } from "feed";
import NodeCache from "node-cache";
import { z } from "zod";
import { generateFeedSchema } from "@shared/schema";

const cache = new NodeCache({ stdTTL: 3600 }); // Cache for 1 hour
const FACEBOOK_ACCESS_TOKEN = process.env.FACEBOOK_ACCESS_TOKEN;

interface FacebookPost {
  id: string;
  message?: string;
  created_time: string;
  permalink_url?: string;
  full_picture?: string;
}

interface FacebookPageData {
  id: string;
  name: string;
  posts?: {
    data: FacebookPost[];
  };
}

// Extract Facebook page ID from URL
function extractPageId(url: string): string | null {
  try {
    const urlObj = new URL(url);
    const pathname = urlObj.pathname;
    
    // Handle various Facebook URL formats
    const patterns = [
      /\/([^\/]+)\/?$/,           // facebook.com/pagename
      /\/pages\/[^\/]+\/(\d+)/,   // facebook.com/pages/name/123456
      /profile\.php\?id=(\d+)/,   // facebook.com/profile.php?id=123456
    ];

    for (const pattern of patterns) {
      const match = pathname.match(pattern) || url.match(pattern);
      if (match && match[1]) {
        return match[1];
      }
    }

    return null;
  } catch {
    return null;
  }
}

// Fetch Facebook page data
async function fetchFacebookPage(pageIdentifier: string): Promise<FacebookPageData> {
  if (!FACEBOOK_ACCESS_TOKEN) {
    throw new Error("Facebook access token is not configured");
  }

  const fields = "id,name,posts{id,message,created_time,permalink_url,full_picture}";
  const url = `https://graph.facebook.com/v18.0/${pageIdentifier}?fields=${fields}&access_token=${FACEBOOK_ACCESS_TOKEN}`;

  const response = await fetch(url);
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    if (response.status === 404) {
      throw new Error("Facebook page not found. Please check the URL and make sure the page is public.");
    }
    throw new Error(error.error?.message || "Failed to fetch Facebook page data");
  }

  return response.json();
}

// Generate RSS feed XML
function generateRssFeed(pageData: FacebookPageData, baseUrl: string): string {
  const feed = new Feed({
    title: pageData.name,
    description: `RSS feed for ${pageData.name} Facebook page`,
    id: `${baseUrl}/api/feed/${pageData.id}`,
    link: `https://www.facebook.com/${pageData.id}`,
    language: "en",
    favicon: `${baseUrl}/favicon.png`,
    copyright: `All rights reserved ${new Date().getFullYear()}, ${pageData.name}`,
    updated: new Date(),
    generator: "FB RSS Feed Generator",
    feedLinks: {
      rss2: `${baseUrl}/api/feed/${pageData.id}`,
    },
  });

  const posts = pageData.posts?.data || [];
  
  posts.forEach((post) => {
    feed.addItem({
      title: post.message 
        ? (post.message.slice(0, 100) + (post.message.length > 100 ? "..." : ""))
        : "Facebook Post",
      id: post.id,
      link: post.permalink_url || `https://www.facebook.com/${post.id}`,
      description: post.message || "",
      content: post.message || "",
      date: new Date(post.created_time),
      image: post.full_picture,
    });
  });

  return feed.rss2();
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Generate RSS feed from Facebook page URL
  app.post("/api/generate-feed", async (req, res) => {
    try {
      const validatedData = generateFeedSchema.parse(req.body);
      const { pageUrl } = validatedData;

      // Extract page ID from URL
      const pageIdentifier = extractPageId(pageUrl);
      if (!pageIdentifier) {
        return res.status(400).json({ 
          message: "Invalid Facebook page URL. Please provide a valid Facebook page URL." 
        });
      }

      // Fetch page data from Facebook
      const pageData = await fetchFacebookPage(pageIdentifier);
      
      // Generate base URL for feed links
      const baseUrl = `${req.protocol}://${req.get('host')}`;
      
      // Generate RSS feed
      const feedXml = generateRssFeed(pageData, baseUrl);
      
      // Cache the feed
      cache.set(pageData.id, {
        feedXml,
        pageTitle: pageData.name,
        postsCount: pageData.posts?.data?.length || 0,
      });

      // Return feed metadata
      res.json({
        feedUrl: `${baseUrl}/api/feed/${pageData.id}`,
        pageTitle: pageData.name,
        pageId: pageData.id,
        postsCount: pageData.posts?.data?.length || 0,
      });
    } catch (error) {
      console.error("Error generating feed:", error);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: error.errors[0]?.message || "Invalid input" 
        });
      }
      
      if (error instanceof Error) {
        return res.status(400).json({ message: error.message });
      }
      
      res.status(500).json({ 
        message: "An unexpected error occurred while generating the feed" 
      });
    }
  });

  // Serve RSS feed
  app.get("/api/feed/:pageId", async (req, res) => {
    try {
      const { pageId } = req.params;

      // Check cache first
      const cached = cache.get<{ feedXml: string; pageTitle: string; postsCount: number }>(pageId);
      
      if (cached) {
        res.set("Content-Type", "application/rss+xml; charset=utf-8");
        return res.send(cached.feedXml);
      }

      // If not cached, fetch fresh data
      const pageData = await fetchFacebookPage(pageId);
      const baseUrl = `${req.protocol}://${req.get('host')}`;
      const feedXml = generateRssFeed(pageData, baseUrl);
      
      // Cache the feed
      cache.set(pageId, {
        feedXml,
        pageTitle: pageData.name,
        postsCount: pageData.posts?.data?.length || 0,
      });

      res.set("Content-Type", "application/rss+xml; charset=utf-8");
      res.send(feedXml);
    } catch (error) {
      console.error("Error serving feed:", error);
      
      if (error instanceof Error) {
        res.status(400).send(`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Error</title>
    <description>${error.message}</description>
  </channel>
</rss>`);
      } else {
        res.status(500).send(`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Error</title>
    <description>An unexpected error occurred</description>
  </channel>
</rss>`);
      }
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
