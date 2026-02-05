import { logger } from '@utils/logger';
import { env } from '@config/env';
import { ExampleScraper } from '@scrapers/ExampleScraper';
import { DataExporter } from '@services/DataExporter';
import type { Lead } from '@interfaces/index';

/**
 * Main application entry point
 */
async function main() {
	logger.info('Lead Generation Automation started', {
		environment: env.NODE_ENV,
		logLevel: env.LOG_LEVEL,
	});

	try {
		// Example usage: Scrape a website
		const targetUrl = 'https://example.com/team'; // Replace with actual URL
		const scraper = new ExampleScraper(targetUrl);

		logger.info('Starting scraping process...');
		const result = await scraper.scrape();

		if (!result.success || !result.data || result.data.length === 0) {
			logger.warn('No leads found or scraping failed');
			return;
		}

		// Filter valid leads and deduplicate
		let leads: Lead[] = result.data;
		leads = DataExporter.filterValid(leads);
		leads = DataExporter.deduplicate(leads);

		logger.info(`Processed ${leads.length} unique valid leads`);

		// Export to file
		const exportPath = await DataExporter.export(leads, {
			format: env.EXPORT_FORMAT,
			outputPath: env.EXPORT_PATH,
		});

		logger.info(`Successfully exported leads to: ${exportPath}`);
		logger.info('Lead generation completed successfully');
	} catch (error) {
		const errorMessage = error instanceof Error ? error.message : 'Unknown error';
		logger.error('Lead generation failed', {
			error: errorMessage,
			stack: error instanceof Error ? error.stack : undefined,
		});
		process.exit(1);
	}
}

// Run the application if this is the main module
if (require.main === module) {
	main();
}

export { main };
