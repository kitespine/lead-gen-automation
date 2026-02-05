import { createObjectCsvWriter } from 'csv-writer';
import { writeFile } from 'node:fs/promises';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import type { Lead, ExportOptions } from '@interfaces/index';
import { logger } from '@utils/logger';

export class DataExporter {
	/**
	 * Export leads to CSV format
	 */
	static async toCSV(leads: Lead[], outputPath: string, filename?: string): Promise<string> {
		try {
			await mkdir(path.dirname(outputPath), { recursive: true });

			const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
			const finalFilename = filename || `leads_${timestamp}.csv`;
			const fullPath = path.join(outputPath, finalFilename);

			const csvWriter = createObjectCsvWriter({
				path: fullPath,
				header: [
					{ id: 'id', title: 'ID' },
					{ id: 'firstName', title: 'First Name' },
					{ id: 'lastName', title: 'Last Name' },
					{ id: 'fullName', title: 'Full Name' },
					{ id: 'email', title: 'Email' },
					{ id: 'phone', title: 'Phone' },
					{ id: 'company', title: 'Company' },
					{ id: 'jobTitle', title: 'Job Title' },
					{ id: 'linkedinUrl', title: 'LinkedIn URL' },
					{ id: 'website', title: 'Website' },
					{ id: 'location', title: 'Location' },
					{ id: 'industry', title: 'Industry' },
					{ id: 'companySize', title: 'Company Size' },
					{ id: 'source', title: 'Source' },
					{ id: 'scrapedAt', title: 'Scraped At' },
				],
			});

			await csvWriter.writeRecords(leads);
			logger.info(`Exported ${leads.length} leads to CSV: ${fullPath}`);

			return fullPath;
		} catch (error) {
			const errorMessage = error instanceof Error ? error.message : 'Unknown error';
			logger.error('Failed to export to CSV', { error: errorMessage });
			throw error;
		}
	}

	/**
	 * Export leads to JSON format
	 */
	static async toJSON(leads: Lead[], outputPath: string, filename?: string): Promise<string> {
		try {
			await mkdir(outputPath, { recursive: true });

			const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
			const finalFilename = filename || `leads_${timestamp}.json`;
			const fullPath = path.join(outputPath, finalFilename);

			const jsonData = JSON.stringify(leads, null, 2);
			await writeFile(fullPath, jsonData, 'utf-8');

			logger.info(`Exported ${leads.length} leads to JSON: ${fullPath}`);

			return fullPath;
		} catch (error) {
			const errorMessage = error instanceof Error ? error.message : 'Unknown error';
			logger.error('Failed to export to JSON', { error: errorMessage });
			throw error;
		}
	}

	/**
	 * Main export method that delegates to specific format handlers
	 */
	static async export(leads: Lead[], options: ExportOptions): Promise<string> {
		logger.info(`Exporting ${leads.length} leads in ${options.format} format`);

		switch (options.format) {
			case 'csv':
				return await this.toCSV(leads, options.outputPath, options.filename);
			case 'json':
				return await this.toJSON(leads, options.outputPath, options.filename);
			default:
				throw new Error(`Unsupported export format: ${options.format}`);
		}
	}

	/**
	 * Deduplicate leads by email, phone, or LinkedIn URL
	 */
	static deduplicate(leads: Lead[]): Lead[] {
		const seen = new Set<string>();
		const unique: Lead[] = [];

		for (const lead of leads) {
			const key = lead.email || lead.phone || lead.linkedinUrl || '';
			if (key && !seen.has(key)) {
				seen.add(key);
				unique.push(lead);
			}
		}

		logger.info(`Deduplicated ${leads.length} leads to ${unique.length} unique leads`);
		return unique;
	}

	/**
	 * Filter out invalid leads (no contact information)
	 */
	static filterValid(leads: Lead[]): Lead[] {
		const valid = leads.filter(lead => lead.email || lead.phone || lead.linkedinUrl);
		logger.info(`Filtered ${leads.length} leads to ${valid.length} valid leads`);
		return valid;
	}
}

export default DataExporter;
