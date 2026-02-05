# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a TypeScript-based lead generation automation system focused on web scraping and data collection. The project uses modern Node.js with strict type checking and follows a modular architecture.

**Tech Stack:** Node.js 16+, TypeScript 5.3+, Axios, Cheerio, Puppeteer, Winston, Zod, Jest

## Essential Commands

```bash
# Development
npm run dev              # Run with ts-node
npm start               # Run production build
npm run build           # Compile TypeScript to dist/

# Testing & Quality
npm test                # Run Jest tests
npm run test:coverage   # Run tests with coverage report
npm run lint            # Check code style (ESLint)
npm run lint:fix        # Auto-fix linting issues
npm run format          # Format code (Prettier)

# Scraping
npm run scrape          # Run scrapers directly

# Maintenance
npm run clean           # Remove dist/, processed data, and logs
```

## Architecture

### Core Components

**BaseScraper (`src/scrapers/BaseScraper.ts`)**
- Abstract base class for all scrapers
- Provides retry logic, rate limiting, text cleaning utilities
- All custom scrapers must extend this class and implement `scrape()` method

**Lead Model (`src/models/Lead.ts`)**
- Zod-validated data model for lead information
- Includes validation methods (`isValid()`, `getFullName()`)
- Enforces data integrity before storage/export

**DataExporter (`src/services/DataExporter.ts`)**
- Handles CSV and JSON export formats
- Provides deduplication and validation filtering
- Automatically creates timestamped export files in `data/exports/`

**Logger (`src/utils/logger.ts`)**
- Winston-based structured logging
- Console output (colorized) + file logging (logs/)
- Log levels: error, warn, info, debug

**Environment Config (`src/config/env.ts`)**
- Zod-validated environment variables
- Type-safe configuration with defaults
- Validates required settings on startup

### Path Aliases

TypeScript path mapping is configured in tsconfig.json:
- `@/*` → `src/*`
- `@scrapers/*` → `src/scrapers/*`
- `@models/*` → `src/models/*`
- `@utils/*` → `src/utils/*`
- `@config/*` → `src/config/*`
- `@services/*` → `src/services/*`
- `@interfaces/*` → `src/interfaces/*`

Always use these aliases for imports instead of relative paths.

### Data Flow

1. **Scraper** → Fetches raw data from target website
2. **BaseScraper utilities** → Cleans and extracts contact information
3. **Lead model** → Validates scraped data
4. **DataExporter** → Filters, deduplicates, and exports to file

## Creating New Scrapers

When creating a new scraper:

1. Create file in `src/scrapers/NewScraper.ts`
2. Extend `BaseScraper` class
3. Implement `scrape(): Promise<ScraperResult<Lead>>` method
4. Use inherited helper methods:
   - `this.retryRequest()` - Retry failed HTTP requests
   - `this.cleanText()` - Clean whitespace from text
   - `this.extractEmail()` - Extract email from text
   - `this.extractPhone()` - Extract phone from text
   - `this.validateLead()` - Check if lead has contact info
   - `this.logResults()` - Log scraping results
5. Export from `src/scrapers/index.ts`

**Example pattern:**
```typescript
export class NewScraper extends BaseScraper {
  constructor(url: string) {
    super({ url }, 'NewScraper');
  }

  async scrape(): Promise<ScraperResult<Lead>> {
    const startTime = Date.now();
    const leads: Lead[] = [];

    try {
      const response = await this.retryRequest(() =>
        this.httpClient.get(this.config.url)
      );

      // Scraping logic here...

      return {
        success: true,
        data: leads,
        metadata: {
          totalFound: leads.length,
          totalScraped: leads.length,
          duration: Date.now() - startTime,
          source: this.config.url,
        },
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        metadata: { /* ... */ },
      };
    }
  }
}
```

## Code Conventions

### Imports
- Use path aliases (`@utils/logger`, not `../../utils/logger`)
- Group imports: Node.js built-ins → External packages → Internal modules
- Using CommonJS (`require`/`module.exports`) with TypeScript

### Types
- Prefer interfaces for data shapes, types for unions/intersections
- All scrapers must return `ScraperResult<Lead>`
- Use Zod schemas for runtime validation
- Avoid `any` - use `unknown` and type guards instead

### Error Handling
- Always use try-catch in scraper `scrape()` methods
- Return `ScraperResult` with success flag and error message
- Log errors with structured context using `logger.error()`
- Use `this.retryRequest()` for network requests

### Logging
- Use structured logging with metadata objects
- Log levels: `error` (failures), `warn` (retries/issues), `info` (progress), `debug` (detailed traces)
- Include context: scraper name, URL, duration, counts

### Code Style
- Prettier: 100 char width, tabs, single quotes, trailing commas
- ESLint enforces import ordering and type safety
- Use async/await (not .then/.catch)
- Prefer arrow functions for class methods where appropriate

## Environment Variables

Required settings in `.env`:

```env
NODE_ENV=development|production|test
LOG_LEVEL=error|warn|info|debug

SCRAPER_TIMEOUT=30000          # Request timeout in ms
SCRAPER_MAX_RETRIES=3          # Max retry attempts
SCRAPER_CONCURRENT_LIMIT=5     # Max concurrent requests
SCRAPER_USER_AGENT="..."       # User agent string

EXPORT_FORMAT=csv|json         # Default export format
EXPORT_PATH=./data/exports     # Export directory
```

Copy `.env.example` to `.env` and customize.

## Testing

- Tests use Jest with ts-jest for TypeScript support
- Place tests in `tests/` directory or colocate as `*.test.ts`
- Mock HTTP requests with `nock` or Jest mocks
- Run tests before committing changes
- Test commands: `npm test` (run once), `npm run test:watch` (watch mode), `npm run test:coverage` (with coverage)

## Data Management

**Directory structure:**
- `data/raw/` - Raw scraped data (intermediate storage)
- `data/processed/` - Cleaned/transformed data
- `data/exports/` - Final exports (CSV/JSON with timestamps)

**Lead deduplication:** Leads are deduplicated by email → phone → LinkedIn URL (first match wins).

**Validation:** Leads must have at least one contact method (email, phone, or LinkedIn URL) to be considered valid.

## Important Notes

- **Rate limiting:** Respect target website rate limits. Use `SCRAPER_CONCURRENT_LIMIT` to control parallelism.
- **Legal compliance:** Only scrape publicly available data. Check robots.txt and terms of service.
- **Proxy support:** Configure proxy in `.env` if needed for large-scale scraping.
- **Browser automation:** Use Puppeteer/Playwright for JavaScript-heavy sites (see package.json dependencies).
- **TypeScript strict mode:** All type errors must be fixed before building.
