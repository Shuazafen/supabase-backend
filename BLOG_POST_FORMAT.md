# Blog Post JSON Format

This document describes the JSON format for creating and updating blog posts via the API.

## Complete Example

```json
{
  "title": "How to Launch Your Tech Career in 2026",
  "slug": "launch-tech-career-2026",
  "content": "<h2>Introduction</h2><p>Starting a career in technology has never been more accessible...</p>",
  "excerpt": "A comprehensive guide to starting your tech career.",
  "featured_image_url": "https://example.com/images/tech-career.jpg",
  "author_name": "Titans Careers Team",
  "category": "Career Advice",
  "tags": ["career", "technology", "beginners"],
  "is_published": true,
  "published_at": "2026-01-10T13:00:00Z",
  "meta_title": "How to Launch Your Tech Career in 2026 - Titans Careers",
  "meta_description": "Learn the essential steps to launch your technology career in 2026."
}
```

## Field Descriptions

### Required Fields ✅

| Field | Type | Description |
|-------|------|-------------|
| `title` | `string` | The title of the blog post (displayed as main heading) |
| `slug` | `string` | URL-friendly identifier (must be unique, lowercase, hyphens only) |
| `content` | `string` | The main content of the blog post (HTML format supported) |

### Optional Fields

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `excerpt` | `string` | `null` | Short summary/preview of the blog post (shown in listings) |
| `featured_image_url` | `string` | `null` | URL to the featured/header image for the post |
| `author_name` | `string` | `"Titans Careers Team"` | Name of the blog post author |
| `category` | `string` | `null` | Category/topic of the blog post (e.g., "Career Advice", "Tech News") |
| `tags` | `array` | `[]` | Array of tags/keywords for the blog post |
| `is_published` | `boolean` | `false` | Publication status (true = published, false = draft) |
| `published_at` | `string` | Auto-generated | ISO 8601 timestamp of publication (auto-set if published) |
| `meta_title` | `string` | `null` | SEO meta title (for search engines) |
| `meta_description` | `string` | `null` | SEO meta description (for search engines) |

## Status Management

The `is_published` field controls the blog post status:
- `is_published: true` → Status: **published** (visible to public)
- `is_published: false` → Status: **draft** (not visible to public)

## Slug Requirements

The `slug` must be:
- **Unique** (no two blog posts can have the same slug)
- **URL-friendly** (lowercase letters, numbers, and hyphens only)
- **Descriptive** (should represent the content)

Examples of good slugs:
- `how-to-prepare-for-tech-interviews`
- `top-10-coding-bootcamps-2026`
- `understanding-machine-learning-basics`

## Tags Format

Tags can be provided as:
- **Array**: `["career", "technology", "beginners"]`
- **Comma-separated string** (when using form-data): `"career, technology, beginners"`

## Content Format

The `content` field supports HTML formatting:

```json
{
  "content": "<h2>Section Title</h2><p>Paragraph text with <strong>bold</strong> and <em>italic</em>.</p><ul><li>List item 1</li><li>List item 2</li></ul>"
}
```

For better readability, you can also use plain text, which will be auto-formatted.

## Minimal Valid Example

The minimum required fields to create a blog post:

```json
{
  "title": "My First Blog Post",
  "slug": "my-first-blog-post",
  "content": "This is the content of my first blog post!"
}
```

## Draft vs Published Example

### Draft (not visible to public)
```json
{
  "title": "Work in Progress Article",
  "slug": "work-in-progress",
  "content": "This is still being written...",
  "is_published": false
}
```

### Published (visible to public)
```json
{
  "title": "Complete Article",
  "slug": "complete-article",
  "content": "This is ready for the world to see!",
  "is_published": true,
  "published_at": "2026-01-10T13:00:00Z"
}
```

## Full Featured Example

```json
{
  "title": "The Ultimate Guide to Python Programming for Beginners",
  "slug": "ultimate-python-guide-beginners",
  "content": "<h2>Why Learn Python?</h2><p>Python is one of the most versatile programming languages...</p><h2>Getting Started</h2><p>First, you'll need to install Python...</p><h2>Your First Program</h2><pre><code>print('Hello, World!')</code></pre>",
  "excerpt": "A comprehensive beginner's guide to Python programming, covering installation, basics, and your first projects.",
  "featured_image_url": "https://cdn.example.com/images/python-guide.jpg",
  "author_name": "Sarah Johnson",
  "category": "Programming Tutorials",
  "tags": ["python", "programming", "beginners", "tutorial", "coding"],
  "is_published": true,
  "published_at": "2026-01-10T09:00:00Z",
  "meta_title": "Ultimate Python Guide for Beginners 2026 | Titans Careers",
  "meta_description": "Learn Python programming from scratch with our comprehensive beginner's guide. Step-by-step tutorials, examples, and projects to get you started."
}
```

## API Endpoints

### Create a Blog Post
```http
POST /create-blog-post
Content-Type: application/json

{
  "title": "...",
  "slug": "...",
  "content": "..."
}
```

### Update a Blog Post
```http
PATCH /update-blog
Content-Type: application/json

{
  "slug": "existing-slug",
  "title": "Updated Title"
}
```

### Delete a Blog Post
```http
DELETE /delete-blog
Content-Type: application/json

{
  "slug": "blog-to-delete"
}
```

## Common Errors

### Duplicate Slug
```json
{
  "error": "A blog post with this slug already exists"
}
```
**Solution**: Choose a different, unique slug.

### Missing Required Field
```json
{
  "error": "title is required"
}
```
**Solution**: Ensure all required fields (title, slug, content) are provided.

## Tips for Quality Blog Posts

1. **Write descriptive titles** that accurately represent the content
2. **Create unique, SEO-friendly slugs** (lowercase, hyphens, no special characters)
3. **Write compelling excerpts** (100-200 characters) for preview cards
4. **Use high-quality featured images** (recommended: 1200x630px for social sharing)
5. **Add relevant tags** (3-7 tags) to improve discoverability
6. **Fill in meta fields** for better SEO performance
7. **Preview as draft** before publishing to ensure everything looks correct

## Batch Creation Script Example

If you need to create multiple blog posts, you can use this PowerShell example:

```powershell
$blogPosts = @(
    @{
        title = "First Post"
        slug = "first-post"
        content = "Content here..."
        is_published = $true
    },
    @{
        title = "Second Post"
        slug = "second-post"
        content = "More content..."
        is_published = $false
    }
)

foreach ($post in $blogPosts) {
    Invoke-RestMethod -Uri "https://your-api.com/create-blog-post" `
        -Method POST `
        -Headers @{ "apikey" = "your-api-key" } `
        -Body ($post | ConvertTo-Json) `
        -ContentType "application/json"
}
```
