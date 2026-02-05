export interface Lead {
	id?: string;
	firstName?: string;
	lastName?: string;
	fullName?: string;
	email?: string;
	phone?: string;
	company?: string;
	jobTitle?: string;
	linkedinUrl?: string;
	website?: string;
	location?: string;
	industry?: string;
	companySize?: string;
	source: string;
	scrapedAt: Date;
	metadata?: Record<string, unknown>;
}

export interface ScraperConfig {
	url: string;
	timeout?: number;
	retries?: number;
	headers?: Record<string, string>;
	proxy?: ProxyConfig;
}

export interface ProxyConfig {
	host: string;
	port: number;
	username?: string;
	password?: string;
}

export interface ScraperResult<T = Lead> {
	success: boolean;
	data?: T[];
	error?: string;
	metadata?: {
		totalFound: number;
		totalScraped: number;
		duration: number;
		source: string;
	};
}

export interface ExportOptions {
	format: 'csv' | 'json' | 'xlsx';
	outputPath: string;
	filename?: string;
}

export type LogLevel = 'error' | 'warn' | 'info' | 'debug';

export interface RateLimitConfig {
	requests: number;
	windowMs: number;
}
