import { BaseScraper } from './BaseScraper';
import * as cheerio from 'cheerio';
import type { ScraperResult, Lead } from '@interfaces/index';
import { logger } from '@utils/logger';

/**
 * Scraper for business directories (Yellow Pages, Yelp, local directories)
 * Extracts business listings with contact information
 */
export class BusinessDirectoryScraper extends BaseScraper {
	constructor(directoryUrl: string) {
		super({ url: directoryUrl }, 'BusinessDirectoryScraper');
	}

	async scrape(): Promise<ScraperResult<Lead>> {
		const startTime = Date.now();
		const leads: Lead[] = [];

		try {
			logger.info(`${this.name}: Starting scrape of ${this.config.url}`);

			const response = await this.retryRequest(() =>
				this.httpClient.get(this.config.url)
			);

			const $ = cheerio.load(response.data);

			// Common selectors for business listings
			const listingSelectors = [
				'.listing',
				'.business-listing',
				'.result',
				'.search-result',
				'.business-card',
				'.company-listing',
				'[class*="listing"]',
				'[class*="result"]',
				'[class*="business"]',
				'article',
			];

			// Try each selector
			for (const selector of listingSelectors) {
				const $listings = $(selector);
				if ($listings.length > 0) {
					logger.info(
						`${this.name}: Found ${$listings.length} listings using selector: ${selector}`
					);

					$listings.each((_, element) => {
						const $el = $(element);
						const textContent = $el.text();

						const lead: Partial<Lead> = {
							// Business/Company name
							company:
								this.cleanText(
									$el
										.find(
											'.business-name, .company-name, .name, h2, h3, h4, [class*="business-name"], [class*="company"]'
										)
										.first()
										.text()
								) || this.cleanText($el.find('a').first().text()),

							// Contact person (if available)
							fullName: this.cleanText(
								$el.find('.contact-person, .owner, [class*="contact"]').first().text()
							),

							// Phone
							phone:
								this.extractPhone(textContent) ||
								this.extractPhone(
									$el.find('a[href^="tel:"], [class*="phone"]').text()
								),

							// Email
							email:
								this.extractEmail(textContent) ||
								this.extractEmail($el.find('a[href^="mailto:"]').attr('href') || ''),

							// Website
							website:
								$el.find('a[href*="http"]').attr('href') ||
								$el.find('[class*="website"] a').attr('href'),

							// Location/Address
							location: this.cleanText(
								$el
									.find('.address, .location, [class*="address"], [class*="location"]')
									.first()
									.text()
							),

							// Industry/Category
							industry: this.cleanText(
								$el.find('.category, .industry, [class*="category"]').first().text()
							),

							source: this.config.url,
							scrapedAt: new Date(),
						};

						// For directories, company name is often the primary identifier
						if (lead.company || this.validateLead(lead)) {
							leads.push(lead as Lead);
						}
					});

					// If we found listings with this selector, no need to try others
					if (leads.length > 0) break;
				}
			}

			const result: ScraperResult = {
				success: true,
				data: leads,
				metadata: {
					totalFound: leads.length,
					totalScraped: leads.length,
					duration: Date.now() - startTime,
					source: this.config.url,
				},
			};

			this.logResults(result);
			return result;
		} catch (error) {
			const duration = Date.now() - startTime;
			const errorMessage = error instanceof Error ? error.message : 'Unknown error';

			const result: ScraperResult = {
				success: false,
				error: errorMessage,
				metadata: {
					totalFound: 0,
					totalScraped: 0,
					duration,
					source: this.config.url,
				},
			};

			this.logResults(result);
			return result;
		}
	}
}

export default BusinessDirectoryScraper;
