import { z } from 'zod';
import type { Lead as LeadType } from '@interfaces/index';

export const LeadSchema = z.object({
	id: z.string().uuid().optional(),
	firstName: z.string().optional(),
	lastName: z.string().optional(),
	fullName: z.string().optional(),
	email: z.string().email().optional(),
	phone: z.string().optional(),
	company: z.string().optional(),
	jobTitle: z.string().optional(),
	linkedinUrl: z.string().url().optional(),
	website: z.string().url().optional(),
	location: z.string().optional(),
	industry: z.string().optional(),
	companySize: z.string().optional(),
	source: z.string(),
	scrapedAt: z.date(),
	metadata: z.record(z.unknown()).optional(),
});

export class Lead implements LeadType {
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
	source!: string;
	scrapedAt!: Date;
	metadata?: Record<string, unknown>;

	constructor(data: LeadType) {
		const validated = LeadSchema.parse(data);
		Object.assign(this, validated);
	}

	toJSON(): LeadType {
		return {
			id: this.id,
			firstName: this.firstName,
			lastName: this.lastName,
			fullName: this.fullName,
			email: this.email,
			phone: this.phone,
			company: this.company,
			jobTitle: this.jobTitle,
			linkedinUrl: this.linkedinUrl,
			website: this.website,
			location: this.location,
			industry: this.industry,
			companySize: this.companySize,
			source: this.source,
			scrapedAt: this.scrapedAt,
			metadata: this.metadata,
		};
	}

	isValid(): boolean {
		return !!(this.email || this.phone || this.linkedinUrl);
	}

	getFullName(): string {
		if (this.fullName) return this.fullName;
		if (this.firstName && this.lastName) return `${this.firstName} ${this.lastName}`;
		return this.firstName || this.lastName || 'Unknown';
	}
}

export default Lead;
