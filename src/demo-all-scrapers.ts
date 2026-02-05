/**
 * Demo script showing how to use all three scrapers
 *
 * Run with: npx ts-node -r tsconfig-paths/register src/demo-all-scrapers.ts
 */

import { logger } from '@utils/logger';
import { CompanyTeamScraper } from '@scrapers/CompanyTeamScraper';
import { BusinessDirectoryScraper } from '@scrapers/BusinessDirectoryScraper';
import { LinkedInPublicScraper } from '@scrapers/LinkedInPublicScraper';
import { DataExporter } from '@services/DataExporter';
import type { Lead } from '@interfaces/index';

async function main() {
	logger.info('='.repeat(60));
	logger.info('Lead Generation Demo - Using All Three Scrapers');
	logger.info('='.repeat(60));

	let allLeads: Lead[] = [];

	// ==========================================
	// 1. COMPANY TEAM PAGES
	// ==========================================
	logger.info('\n📋 SCRAPING COMPANY TEAM PAGES...\n');

	const companyUrls = [
		// Replace these with real company team pages
		'https://example.com/team',
		'https://example.com/about',
	];

	for (const url of companyUrls) {
		logger.info(`Scraping company: ${url}`);
		const scraper = new CompanyTeamScraper(url);
		const result = await scraper.scrape();

		if (result.success && result.data) {
			allLeads.push(...result.data);
			logger.info(`✅ Found ${result.data.length} leads`);
		} else {
			logger.warn(`❌ Failed: ${result.error}`);
		}

		// Rate limiting
		await sleep(2000);
	}

	// ==========================================
	// 2. BUSINESS DIRECTORIES
	// ==========================================
	logger.info('\n📁 SCRAPING BUSINESS DIRECTORIES...\n');

	const directoryUrls = [
		// Replace with real directory URLs
		'https://www.yellowpages.com/search?search_terms=plumber&geo_location_terms=New+York',
		// Note: Most directories require you to navigate to search results first
	];

	for (const url of directoryUrls) {
		logger.info(`Scraping directory: ${url}`);
		const scraper = new BusinessDirectoryScraper(url);
		const result = await scraper.scrape();

		if (result.success && result.data) {
			allLeads.push(...result.data);
			logger.info(`✅ Found ${result.data.length} businesses`);
		} else {
			logger.warn(`❌ Failed: ${result.error}`);
		}

		// Rate limiting
		await sleep(3000);
	}

	// ==========================================
	// 3. LINKEDIN PUBLIC PROFILES
	// ==========================================
	logger.info('\n💼 SCRAPING LINKEDIN PUBLIC PROFILES...\n');
	logger.warn('⚠️  Remember: LinkedIn has strict ToS - use responsibly!');

	const linkedinUrls: string[] = [
		// Replace with real LinkedIn profile URLs
		// 'https://www.linkedin.com/in/example-profile',
	];

	if (linkedinUrls.length > 0) {
		// Use the built-in rate-limited multiple scraper
		const linkedinLeads = await LinkedInPublicScraper.scrapeMultiple(linkedinUrls, 5000);
		allLeads.push(...linkedinLeads);
		logger.info(`✅ Found ${linkedinLeads.length} LinkedIn profiles`);
	} else {
		logger.info('No LinkedIn URLs provided - skipping');
	}

	// ==========================================
	// PROCESS & EXPORT RESULTS
	// ==========================================
	logger.info('\n' + '='.repeat(60));
	logger.info('PROCESSING RESULTS');
	logger.info('='.repeat(60) + '\n');

	logger.info(`Total leads collected: ${allLeads.length}`);

	// Filter and deduplicate
	allLeads = DataExporter.filterValid(allLeads);
	logger.info(`Valid leads (with contact info): ${allLeads.length}`);

	allLeads = DataExporter.deduplicate(allLeads);
	logger.info(`Unique leads after deduplication: ${allLeads.length}`);

	// Export to CSV
	if (allLeads.length > 0) {
		const csvPath = await DataExporter.export(allLeads, {
			format: 'csv',
			outputPath: './data/exports',
			filename: 'all-leads-demo.csv',
		});
		logger.info(`\n✅ Exported to: ${csvPath}`);

		// Also export to JSON for backup
		const jsonPath = await DataExporter.export(allLeads, {
			format: 'json',
			outputPath: './data/exports',
			filename: 'all-leads-demo.json',
		});
		logger.info(`✅ Exported to: ${jsonPath}`);

		// Show summary
		logger.info('\n' + '='.repeat(60));
		logger.info('SUMMARY');
		logger.info('='.repeat(60));
		logger.info(`Total unique leads: ${allLeads.length}`);
		logger.info(`With email: ${allLeads.filter(l => l.email).length}`);
		logger.info(`With phone: ${allLeads.filter(l => l.phone).length}`);
		logger.info(`With LinkedIn: ${allLeads.filter(l => l.linkedinUrl).length}`);
		logger.info('='.repeat(60));
	} else {
		logger.warn('\n⚠️  No leads found. Check your target URLs and try again.');
	}
}

function sleep(ms: number): Promise<void> {
	return new Promise(resolve => setTimeout(resolve, ms));
}

// Run the demo
if (require.main === module) {
	main().catch(error => {
		logger.error('Demo failed:', error);
		process.exit(1);
	});
}

export { main };
