import { BaseScraper } from './BaseScraper';
import * as cheerio from 'cheerio';
import type { ScraperResult, Lead } from '@interfaces/index';
import { logger } from '@utils/logger';

/**
 * Scraper for PUBLIC LinkedIn profiles (without authentication)
 *
 * ⚠️ IMPORTANT WARNINGS:
 * 1. LinkedIn has strict Terms of Service - review before use
 * 2. Only scrapes PUBLIC profiles (no authentication)
 * 3. Rate limiting is CRITICAL - use responsibly
 * 4. LinkedIn may block excessive requests
 * 5. Consider using LinkedIn's official API instead
 *
 * This scraper is for EDUCATIONAL purposes and legal use cases only.
 */
export class LinkedInPublicScraper extends BaseScraper {
	constructor(linkedinUrl: string) {
		super(
			{
				url: linkedinUrl,
				headers: {
					'User-Agent':
						'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
					Accept:
						'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
					'Accept-Language': 'en-US,en;q=0.5',
					'Accept-Encoding': 'gzip, deflate, br',
					Connection: 'keep-alive',
					'Upgrade-Insecure-Requests': '1',
				},
			},
			'LinkedInPublicScraper'
		);
	}

	async scrape(): Promise<ScraperResult<Lead>> {
		const startTime = Date.now();
		const leads: Lead[] = [];

		try {
			logger.warn(
				`${this.name}: Scraping LinkedIn - ensure you comply with LinkedIn's Terms of Service`
			);
			logger.info(`${this.name}: Starting scrape of ${this.config.url}`);

			const response = await this.retryRequest(() =>
				this.httpClient.get(this.config.url)
			);

			const $ = cheerio.load(response.data);

			// LinkedIn public profile structure (as of 2026)
			// Note: LinkedIn frequently changes their HTML structure
			const lead: Partial<Lead> = {
				// Name
				fullName:
					this.cleanText($('h1.top-card-layout__title').text()) ||
					this.cleanText($('.pv-text-details__left-panel h1').text()) ||
					this.cleanText($('h1[class*="name"]').text()),

				// Job title
				jobTitle:
					this.cleanText($('.top-card-layout__headline').text()) ||
					this.cleanText($('.pv-text-details__left-panel .text-body-medium').first().text()) ||
					this.cleanText($('[class*="headline"]').first().text()),

				// Company
				company:
					this.cleanText($('.top-card-layout__second-subline').text()) ||
					this.cleanText($('.pv-text-details__right-panel span').first().text()) ||
					this.cleanText($('[class*="company"]').first().text()),

				// Location
				location:
					this.cleanText($('.top-card-layout__subline-info').text()) ||
					this.cleanText($('.pv-text-details__left-panel .text-body-small').text()) ||
					this.cleanText($('[class*="location"]').first().text()),

				// LinkedIn URL
				linkedinUrl: this.config.url,

				// Extract name parts if possible
				firstName: undefined,
				lastName: undefined,

				source: this.config.url,
				scrapedAt: new Date(),
			};

			// Try to split name
			if (lead.fullName) {
				const nameParts = lead.fullName.split(' ');
				if (nameParts.length >= 2) {
					lead.firstName = nameParts[0];
					lead.lastName = nameParts.slice(1).join(' ');
				}
			}

			// LinkedIn public profiles rarely show email/phone without login
			// But check if any is publicly visible
			const pageText = $.text();
			lead.email = this.extractEmail(pageText);
			lead.phone = this.extractPhone(pageText);

			// Note: Most contact info requires authentication
			if (!lead.email && !lead.phone) {
				logger.warn(
					`${this.name}: No contact info found - this is normal for public LinkedIn profiles`
				);
				logger.info(
					`${this.name}: Consider using LinkedIn's official API or contacting directly via LinkedIn`
				);
			}

			if (lead.fullName) {
				leads.push(lead as Lead);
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

			// LinkedIn often blocks scrapers or returns errors
			if (errorMessage.includes('403') || errorMessage.includes('429')) {
				logger.error(
					`${this.name}: LinkedIn blocked the request - you may need to:
					1. Use a proxy
					2. Increase delays between requests
					3. Use LinkedIn's official API instead`
				);
			}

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

	/**
	 * Helper method to scrape multiple LinkedIn profiles with rate limiting
	 */
	static async scrapeMultiple(urls: string[], delayMs: number = 3000): Promise<Lead[]> {
		const allLeads: Lead[] = [];

		for (const url of urls) {
			const scraper = new LinkedInPublicScraper(url);
			const result = await scraper.scrape();

			if (result.success && result.data) {
				allLeads.push(...result.data);
			}

			// Rate limiting - critical for LinkedIn
			if (urls.indexOf(url) < urls.length - 1) {
				logger.info(`Waiting ${delayMs}ms before next request (rate limiting)...`);
				await new Promise(resolve => setTimeout(resolve, delayMs));
			}
		}

		return allLeads;
	}
}

export default LinkedInPublicScraper;
