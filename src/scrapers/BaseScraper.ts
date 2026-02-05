import axios, { AxiosInstance } from 'axios';
import type { ScraperConfig, ScraperResult, Lead } from '@interfaces/index';
import { logger } from '@utils/logger';
import { env } from '@config/env';

export abstract class BaseScraper {
	protected config: ScraperConfig;
	protected httpClient: AxiosInstance;
	protected name: string;

	constructor(config: ScraperConfig, name: string = 'BaseScraper') {
		this.config = {
			timeout: env.SCRAPER_TIMEOUT,
			retries: env.SCRAPER_MAX_RETRIES,
			...config,
		};
		this.name = name;

		this.httpClient = axios.create({
			timeout: this.config.timeout,
			headers: {
				'User-Agent': env.SCRAPER_USER_AGENT,
				...this.config.headers,
			},
		});
	}

	/**
	 * Main scraping method - must be implemented by subclasses
	 */
	abstract scrape(): Promise<ScraperResult<Lead>>;

	/**
	 * Retry logic for failed requests
	 */
	protected async retryRequest<T>(
		fn: () => Promise<T>,
		retries: number = this.config.retries || 3
	): Promise<T> {
		let lastError: Error | undefined;

		for (let attempt = 1; attempt <= retries; attempt++) {
			try {
				return await fn();
			} catch (error) {
				lastError = error as Error;
				logger.warn(`${this.name}: Attempt ${attempt}/${retries} failed`, {
					error: lastError.message,
				});

				if (attempt < retries) {
					const delay = Math.min(1000 * Math.pow(2, attempt), 10000);
					await this.sleep(delay);
				}
			}
		}

		throw lastError;
	}

	/**
	 * Rate limiting helper
	 */
	protected async sleep(ms: number): Promise<void> {
		return new Promise(resolve => setTimeout(resolve, ms));
	}

	/**
	 * Validate scraped data
	 */
	protected validateLead(lead: Partial<Lead>): lead is Lead {
		return !!(lead.email || lead.phone || lead.linkedinUrl) && !!lead.source;
	}

	/**
	 * Clean text by removing extra whitespace
	 */
	protected cleanText(text: string | undefined): string | undefined {
		return text?.trim().replace(/\s+/g, ' ');
	}

	/**
	 * Extract email from text
	 */
	protected extractEmail(text: string): string | undefined {
		const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
		const match = text.match(emailRegex);
		return match ? match[0] : undefined;
	}

	/**
	 * Extract phone number from text
	 */
	protected extractPhone(text: string): string | undefined {
		const phoneRegex = /(\+\d{1,3}[- ]?)?\(?\d{3}\)?[- ]?\d{3}[- ]?\d{4}/;
		const match = text.match(phoneRegex);
		return match ? match[0] : undefined;
	}

	/**
	 * Log scraping results
	 */
	protected logResults(result: ScraperResult): void {
		if (result.success) {
			logger.info(`${this.name}: Successfully scraped ${result.data?.length || 0} leads`, {
				metadata: result.metadata,
			});
		} else {
			logger.error(`${this.name}: Scraping failed`, { error: result.error });
		}
	}
}

export default BaseScraper;
