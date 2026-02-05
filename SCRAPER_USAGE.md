# Scraper Usage Guide

Your lead generation system now has **three powerful scrapers** ready to use!

## 🎯 Available Scrapers

### 1. **CompanyTeamScraper** - Company Team/About Pages

Extracts employee information from company websites.

**Use for:**
- Company "Team" pages
- "About Us" / "Our Team" pages
- Leadership / Executive pages
- Employee directory pages

**Example:**
```typescript
import { CompanyTeamScraper } from '@scrapers/CompanyTeamScraper';

const scraper = new CompanyTeamScraper('https://company.com/team');
const result = await scraper.scrape();

if (result.success) {
  console.log(`Found ${result.data.length} team members!`);
}
```

### 2. **BusinessDirectoryScraper** - Business Listings

Extracts business information from directories like Yellow Pages, Yelp, etc.

**Use for:**
- Yellow Pages listings
- Yelp business pages
- Industry directories
- Local business listings

**Example:**
```typescript
import { BusinessDirectoryScraper } from '@scrapers/BusinessDirectoryScraper';

const scraper = new BusinessDirectoryScraper(
  'https://www.yellowpages.com/search?search_terms=lawyer&geo_location_terms=NYC'
);
const result = await scraper.scrape();

if (result.success) {
  console.log(`Found ${result.data.length} businesses!`);
}
```

### 3. **LinkedInPublicScraper** - LinkedIn Public Profiles

Extracts information from PUBLIC LinkedIn profiles (no authentication required).

**⚠️ IMPORTANT:** LinkedIn has strict Terms of Service. Use responsibly and legally.

**Use for:**
- Public LinkedIn profiles (when you have the URL)
- Research and recruitment (with proper authorization)
- Educational purposes

**Example:**
```typescript
import { LinkedInPublicScraper } from '@scrapers/LinkedInPublicScraper';

const scraper = new LinkedInPublicScraper(
  'https://www.linkedin.com/in/example-profile'
);
const result = await scraper.scrape();

// For multiple profiles with rate limiting:
const leads = await LinkedInPublicScraper.scrapeMultiple(
  ['url1', 'url2', 'url3'],
  5000 // 5 second delay between requests
);
```

## 🚀 Quick Start - Run All Scrapers

### Option 1: Use the Demo Script

```bash
cd "LEAD GEN"

# Edit src/demo-all-scrapers.ts and add your target URLs
# Then run:
npx ts-node -r tsconfig-paths/register src/demo-all-scrapers.ts
```

### Option 2: Create Your Own Script

Create a new file `src/my-scraper.ts`:

```typescript
import { CompanyTeamScraper } from '@scrapers/CompanyTeamScraper';
import { DataExporter } from '@services/DataExporter';

async function main() {
  // Your target URLs
  const companies = [
    'https://acme.com/team',
    'https://example.com/about',
  ];

  let allLeads = [];

  for (const url of companies) {
    const scraper = new CompanyTeamScraper(url);
    const result = await scraper.scrape();

    if (result.success && result.data) {
      allLeads.push(...result.data);
    }

    // Rate limiting
    await new Promise(r => setTimeout(r, 2000));
  }

  // Export results
  const csvPath = await DataExporter.export(allLeads, {
    format: 'csv',
    outputPath: './data/exports',
  });

  console.log(`✅ Exported ${allLeads.length} leads to: ${csvPath}`);
}

main();
```

Run it:
```bash
npx ts-node -r tsconfig-paths/register src/my-scraper.ts
```

## 📝 Tips & Best Practices

### Rate Limiting
Always add delays between requests to be respectful:

```typescript
// Wait 2-5 seconds between requests
await new Promise(resolve => setTimeout(resolve, 2000));
```

### Error Handling
Scrapers handle errors gracefully:

```typescript
const result = await scraper.scrape();

if (!result.success) {
  console.log(`Error: ${result.error}`);
  // Continue with other URLs or retry
}
```

### Data Quality
Filter and deduplicate your results:

```typescript
import { DataExporter } from '@services/DataExporter';

// Remove leads without contact info
leads = DataExporter.filterValid(leads);

// Remove duplicates
leads = DataExporter.deduplicate(leads);
```

### Batch Processing
Process multiple URLs efficiently:

```typescript
const urls = ['url1', 'url2', 'url3'];

for (const url of urls) {
  const scraper = new CompanyTeamScraper(url);
  const result = await scraper.scrape();

  // Process result...

  // Rate limit
  await new Promise(r => setTimeout(r, 2000));
}
```

## 🔍 What Data Gets Extracted?

Each lead can contain:
- ✅ Full Name (firstName + lastName if possible)
- ✅ Email Address
- ✅ Phone Number
- ✅ Job Title/Position
- ✅ Company Name
- ✅ LinkedIn URL
- ✅ Website
- ✅ Location/Address
- ✅ Industry (for business directories)
- ✅ Source URL
- ✅ Scraped timestamp

## 📊 Export Formats

Export your leads to:
- **CSV** - Compatible with Excel, Google Sheets
- **JSON** - For programmatic use

```typescript
// CSV Export
await DataExporter.export(leads, {
  format: 'csv',
  outputPath: './data/exports',
  filename: 'my-leads.csv'
});

// JSON Export
await DataExporter.export(leads, {
  format: 'json',
  outputPath: './data/exports',
  filename: 'my-leads.json'
});
```

## ⚠️ Legal & Ethical Guidelines

1. **Check robots.txt** before scraping any website
2. **Respect Terms of Service** - especially for LinkedIn
3. **Rate limit** your requests (2-5 seconds between requests)
4. **Public data only** - don't scrape behind logins
5. **Use responsibly** - comply with GDPR, CCPA, and privacy laws
6. **Consider APIs** - many sites offer official APIs

## 🆘 Troubleshooting

### "No leads found"
- Check if the website structure has changed
- Verify the URL is correct and accessible
- Check logs in `logs/combined.log`

### "Request failed with status code 403/429"
- You're being rate limited or blocked
- Increase delays between requests
- Consider using a proxy
- Check if the site allows scraping

### "Module not found" errors
- Make sure to run with: `-r tsconfig-paths/register`
- Or use: `npm run dev` for the main script

## 📚 Next Steps

1. **Test each scraper** with real URLs
2. **Customize selectors** if needed (edit scraper files)
3. **Create batch scripts** for multiple URLs
4. **Set up scheduling** (cron jobs, Task Scheduler)
5. **Build a CRM integration** to import leads automatically

Happy scraping! 🎯
