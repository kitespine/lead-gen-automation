# Quick Start Guide

## ✅ Installation Complete!

Your LEAD GEN project has been successfully set up and all dependencies are installed.

## 🚀 What's Ready

- ✅ TypeScript compilation working
- ✅ All dependencies installed (Node 16-compatible versions)
- ✅ Environment variables configured (.env created)
- ✅ Tests passing (5/5 tests)
- ✅ Path aliases configured (@scrapers, @models, @utils, etc.)
- ✅ Logging system ready (Winston)
- ✅ Data validation ready (Zod)

## 📦 Project Structure

```
LEAD GEN/
├── src/
│   ├── scrapers/       → Create your scrapers here
│   ├── models/         → Lead data model
│   ├── services/       → DataExporter for CSV/JSON
│   ├── utils/          → Logger and utilities
│   ├── config/         → Environment configuration
│   └── interfaces/     → TypeScript type definitions
├── tests/              → Test files
├── data/
│   ├── raw/           → Raw scraped data
│   ├── processed/     → Cleaned data
│   └── exports/       → Final CSV/JSON exports
└── logs/              → Application logs
```

## 🎯 Next Steps

### 1. Configure Your Environment

Edit `.env` file with your settings:
```bash
# Already created for you at C:\Users\Spenc\LEAD GEN\.env
```

### 2. Create Your First Scraper

Create a new file in `src/scrapers/MyFirstScraper.ts`:

```typescript
import { BaseScraper } from './BaseScraper';
import * as cheerio from 'cheerio';
import type { ScraperResult, Lead } from '@interfaces/index';

export class MyFirstScraper extends BaseScraper {
  constructor(url: string) {
    super({ url }, 'MyFirstScraper');
  }

  async scrape(): Promise<ScraperResult<Lead>> {
    const startTime = Date.now();
    const leads: Lead[] = [];

    try {
      const response = await this.retryRequest(() =>
        this.httpClient.get(this.config.url)
      );

      const $ = cheerio.load(response.data);

      // Add your scraping logic here
      // Example: Find contact cards and extract data
      $('.contact-card').each((_, element) => {
        const $el = $(element);

        const lead = {
          fullName: this.cleanText($el.find('.name').text()),
          email: this.extractEmail($el.text()),
          company: this.cleanText($el.find('.company').text()),
          source: this.config.url,
          scrapedAt: new Date(),
        };

        if (this.validateLead(lead)) {
          leads.push(lead as Lead);
        }
      });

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
        error: (error as Error).message,
        metadata: {
          totalFound: 0,
          totalScraped: 0,
          duration: Date.now() - startTime,
          source: this.config.url,
        },
      };
    }
  }
}
```

### 3. Use Your Scraper

Update `src/index.ts` to use your new scraper:

```typescript
import { MyFirstScraper } from '@scrapers/MyFirstScraper';

// In the main() function:
const scraper = new MyFirstScraper('https://example.com/contacts');
```

### 4. Run Your Scraper

```bash
# Development mode
npm run dev

# Or build and run
npm run build
npm start
```

## 📝 Useful Commands

```bash
# Development
npm run dev              # Run with ts-node
npm run build           # Build for production
npm start              # Run production build

# Testing
npm test               # Run all tests
npm run test:watch     # Run tests in watch mode
npm run test:coverage  # Run with coverage report

# Code Quality
npm run lint           # Check code style
npm run lint:fix       # Auto-fix linting issues
npm run format         # Format all code

# Scraping
npm run scrape         # Run main scraper

# Cleanup
npm run clean          # Remove dist/, processed data, logs
```

## 🔍 Key Features

### BaseScraper Helpers

When extending `BaseScraper`, you have access to:

- `this.retryRequest(fn)` - Automatic retry with exponential backoff
- `this.cleanText(text)` - Remove extra whitespace
- `this.extractEmail(text)` - Extract email from string
- `this.extractPhone(text)` - Extract phone from string
- `this.validateLead(lead)` - Check if lead has contact info
- `this.sleep(ms)` - Delay execution (for rate limiting)

### Data Export

```typescript
import { DataExporter } from '@services/DataExporter';

// Export to CSV
await DataExporter.export(leads, {
  format: 'csv',
  outputPath: './data/exports',
  filename: 'my-leads.csv'
});

// Export to JSON
await DataExporter.export(leads, {
  format: 'json',
  outputPath: './data/exports'
});

// Deduplicate leads
const uniqueLeads = DataExporter.deduplicate(leads);

// Filter valid leads (must have email/phone/linkedin)
const validLeads = DataExporter.filterValid(leads);
```

## 📚 Documentation

- **[README.md](README.md)** - Project overview and structure
- **[CLAUDE.md](CLAUDE.md)** - Detailed architecture and conventions for Claude Code

## ⚠️ Important Notes

- Your Node.js version (16.14.0) is supported but consider upgrading to Node 18+ for better performance
- Always check `robots.txt` and terms of service before scraping
- Use rate limiting (`SCRAPER_CONCURRENT_LIMIT` in .env) to be respectful
- Test scrapers on small datasets first

## 🐛 Troubleshooting

If you encounter issues:

1. **Build errors**: Run `npm run build` to see TypeScript errors
2. **Test failures**: Run `npm test` to identify issues
3. **Linting errors**: Run `npm run lint:fix` to auto-fix
4. **Missing dependencies**: Run `npm install` again

## 💡 Tips

1. Start with simple HTTP requests (axios + cheerio) before using Puppeteer
2. Log everything - check `logs/` for debugging
3. Test with small data sets first
4. Use `.env` for configuration, never hardcode URLs/keys
5. Review [CLAUDE.md](CLAUDE.md) for architecture details

Happy scraping! 🎯
