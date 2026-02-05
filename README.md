# Lead Generation Automation

A TypeScript-based web scraping and data collection system for automated lead generation.

## Features

- **Web Scraping**: Extract contact information from websites using Cheerio, Puppeteer, or Playwright
- **Data Validation**: Zod-based schema validation for lead data
- **Multiple Export Formats**: CSV, JSON exports with deduplication
- **Rate Limiting**: Built-in rate limiting to respect target websites
- **Retry Logic**: Automatic retry mechanism for failed requests
- **Logging**: Winston-based structured logging
- **Type Safety**: Full TypeScript support with strict type checking

## Quick Start

### Installation

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit .env with your configuration
```

### Configuration

Edit `.env` file with your settings:

```env
NODE_ENV=development
LOG_LEVEL=info
SCRAPER_TIMEOUT=30000
EXPORT_FORMAT=csv
```

### Running the Application

```bash
# Development mode with hot reload
npm run dev

# Build for production
npm run build

# Run production build
npm start

# Run scrapers directly
npm run scrape
```

## Project Structure

```
LEAD GEN/
├── src/
│   ├── scrapers/        # Scraper implementations
│   ├── models/          # Data models (Lead, etc.)
│   ├── services/        # Business logic (DataExporter, etc.)
│   ├── utils/           # Utility functions (logger, etc.)
│   ├── config/          # Configuration (env parsing)
│   ├── types/           # TypeScript type definitions
│   └── index.ts         # Main entry point
├── tests/               # Test files
├── data/
│   ├── raw/            # Raw scraped data
│   ├── processed/      # Processed data
│   └── exports/        # Final exports (CSV, JSON)
├── logs/               # Application logs
└── scripts/            # Utility scripts

```

## Creating a New Scraper

1. Create a new file in `src/scrapers/YourScraper.ts`
2. Extend the `BaseScraper` class
3. Implement the `scrape()` method
4. Export from `src/scrapers/index.ts`

Example:

```typescript
import { BaseScraper } from './BaseScraper';
import type { ScraperResult, Lead } from '@types/index';

export class YourScraper extends BaseScraper {
  constructor(url: string) {
    super({ url }, 'YourScraper');
  }

  async scrape(): Promise<ScraperResult<Lead>> {
    // Your scraping logic here
  }
}
```

## Development

```bash
# Run linter
npm run lint

# Fix linting issues
npm run lint:fix

# Format code
npm run format

# Run tests
npm test

# Run tests with coverage
npm run test:coverage
```

## Data Export

Leads are automatically exported to the configured format (CSV/JSON). Files are saved to `data/exports/` with timestamps.

## License

MIT
