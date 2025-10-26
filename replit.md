# Facebook RSS Feed Generator

## Overview
A beautiful, production-ready web application that converts public Facebook pages into RSS 2.0 compliant feeds. Built with React, Express.js, and the Facebook Graph API.

## Features
- **Instant Generation**: No authentication or registration required
- **RSS 2.0 Compliant**: Works with all major RSS readers (Feedly, Inoreader, NewsBlur, etc.)
- **Smart Caching**: 1-hour cache for optimal performance
- **Beautiful UI**: Professional design with responsive layout
- **Error Handling**: User-friendly error messages
- **Copy to Clipboard**: One-click feed URL copying

## Architecture

### Frontend
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for lightweight client-side routing
- **Styling**: Tailwind CSS with Shadcn UI components
- **State Management**: TanStack Query (React Query v5)
- **Form Handling**: React Hook Form with Zod validation
- **Design**: Clean, modern developer tool aesthetic with Inter font

### Backend
- **Framework**: Express.js with TypeScript
- **API Integration**: Facebook Graph API v18.0
- **RSS Generation**: Feed package for RSS 2.0 XML
- **Caching**: Node-cache with 1-hour TTL
- **Validation**: Zod schemas for type-safe data validation

### Data Flow
1. User submits Facebook page URL
2. Backend extracts page ID from URL
3. Fetches page data from Facebook Graph API
4. Generates RSS 2.0 XML feed
5. Caches feed for performance
6. Returns feed URL to frontend
7. RSS readers can fetch the feed via GET endpoint

## API Endpoints

### POST /api/generate-feed
Generate an RSS feed from a Facebook page URL.

**Request:**
```json
{
  "pageUrl": "https://www.facebook.com/pagename"
}
```

**Response:**
```json
{
  "feedUrl": "https://your-domain.com/api/feed/123456",
  "pageTitle": "Page Name",
  "pageId": "123456",
  "postsCount": 10
}
```

### GET /api/feed/:pageId
Serve the RSS 2.0 XML feed for a Facebook page.

**Response:** RSS 2.0 XML content

## Environment Variables

### Required
- `FACEBOOK_ACCESS_TOKEN`: Facebook Graph API access token with `pages_read_engagement` permission

### Optional
- `SESSION_SECRET`: Session secret (already configured)

## Deployment to Vercel

This application is ready for Vercel deployment:

1. **Environment Setup**: Add `FACEBOOK_ACCESS_TOKEN` to Vercel environment variables
2. **Build Command**: `npm run build` (Vite builds the frontend)
3. **Output Directory**: `dist` (Vite output)
4. **Install Command**: `npm install`
5. **Dev Command**: `npm run dev`

### Vercel Configuration
The application uses a single Express server that serves both API routes and the Vite-built frontend, making it compatible with Vercel's Node.js runtime.

## Getting Facebook Access Token

1. Visit [Facebook Developers](https://developers.facebook.com/)
2. Create a new app or use an existing one
3. Navigate to Tools > Graph API Explorer
4. Generate an access token with `pages_read_engagement` permission
5. For production, get a long-lived or permanent page access token

## Local Development

```bash
# Install dependencies
npm install

# Set environment variable
# Add FACEBOOK_ACCESS_TOKEN to Replit Secrets

# Start development server
npm run dev

# Application runs on port 5000
```

## Testing
- All interactive elements have `data-testid` attributes for automated testing
- End-to-end tests verify complete user journey
- Form validation ensures data integrity
- Error states are handled gracefully

## User Interface Components

### Sections
1. **Hero**: Introduction and value proposition
2. **Generator**: Main feed generation form
3. **Features**: Three-column feature showcase
4. **How It Works**: Step-by-step guide
5. **FAQ**: Five common questions
6. **Footer**: Navigation and links

### Interactive Elements
- Form input with URL validation
- Generate button with loading state
- Copy to clipboard button
- Success/error status displays
- Navigation links (header and footer)

## Technology Stack
- **Frontend**: React, TypeScript, Tailwind CSS, Shadcn UI, TanStack Query, React Hook Form, Zod
- **Backend**: Express.js, TypeScript, Feed (RSS generation), Node-cache
- **Build**: Vite
- **Deployment**: Vercel-ready

## Project Structure
```
client/
  src/
    pages/
      home.tsx          # Main landing page
    components/         # Shadcn UI components
    lib/               # Query client and utilities
server/
  routes.ts           # API endpoints
  index.ts           # Express server setup
shared/
  schema.ts          # Shared TypeScript types and Zod schemas
```

## Performance Optimizations
- RSS feeds cached for 1 hour
- Lazy loading with React Query
- Optimistic UI updates
- Responsive images and layouts
- Minimal bundle size with tree-shaking

## Security Considerations
- Environment variables for sensitive tokens
- Input validation on both client and server
- Error messages don't expose system details
- CORS configuration for API endpoints
- Public page access only (no private data)

## Future Enhancements
- Support for Facebook groups
- Feed customization (post limits, date filters)
- Image and media handling in feeds
- Webhook support for real-time updates
- Feed management dashboard

## Status
✅ MVP Complete and tested
✅ Ready for production deployment
✅ All features functional
✅ Beautiful UI with responsive design
✅ Comprehensive error handling
