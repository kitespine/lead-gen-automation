import { BaseScraper } from './BaseScraper';
import * as cheerio from 'cheerio';
import type { ScraperResult, Lead } from '@interfaces/index';
import { logger } from '@utils/logger';

/**
 * Scraper for company team/about pages
 * Works with most company websites that have team member listings
 */
export class CompanyTeamScraper extends BaseScraper {
	constructor(teamPageUrl: string) {
		super({ url: teamPageUrl }, 'CompanyTeamScraper');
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

			// Common selectors for team member cards across different websites
			const teamSelectors = [
				'.team-member',
				'.employee',
				'.staff-member',
				'.person-card',
				'.member-card',
				'.team-card',
				'.bio-card',
				'.profile-card',
				'[class*="team"]',
				'[class*="member"]',
				'[class*="employee"]',
			];

			// Try each selector
			for (const selector of teamSelectors) {
				const $members = $(selector);
				if ($members.length > 0) {
					logger.info(`${this.name}: Found ${$members.length} members using selector: ${selector}`);

					$members.each((_, element) => {
						const $el = $(element);

						// Extract all text content for email/phone detection
						const textContent = $el.text();

						// Try multiple selectors for each field
						const lead: Partial<Lead> = {
							// Name
							fullName: this.cleanText(
								$el.find('.name, .full-name, h2, h3, h4, [class*="name"]').first().text()
							),

							// Job title
							jobTitle: this.cleanText(
								$el
									.find(
										'.title, .position, .role, .job-title, [class*="title"], [class*="position"]'
									)
									.first()
									.text()
							),

							// Company (might be in a parent element or meta tag)
							company: this.cleanText(
								$el.find('.company, [class*="company"]').first().text() ||
									$('meta[property="og:site_name"]').attr('content') ||
									$('title').text().split('|')[0].trim()
							),

							// Contact info
							email:
								this.extractEmail(textContent) ||
								this.extractEmail($el.find('a[href^="mailto:"]').attr('href') || ''),

							phone: this.extractPhone(textContent),

							// Social links
							linkedinUrl:
								$el.find('a[href*="linkedin.com"]').attr('href') ||
								$el.find('[class*="linkedin"]').closest('a').attr('href'),

							website: this.config.url,
							source: this.config.url,
							scrapedAt: new Date(),
						};

						// Try to split full name into first/last if available
						if (lead.fullName && !lead.fullName.includes(',')) {
							const nameParts = lead.fullName.split(' ');
							if (nameParts.length >= 2) {
								lead.firstName = nameParts[0];
								lead.lastName = nameParts.slice(1).join(' ');
							}
						}

						// Only save if we found contact information
						if (this.validateLead(lead)) {
							leads.push(lead as Lead);
						}
					});

					// If we found members with this selector, no need to try others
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

export default CompanyTeamScraper;
