import { Lead } from '../src/models/Lead';
import type { Lead as LeadType } from '@interfaces/index';

describe('Lead Model', () => {
	it('should create a valid lead with all fields', () => {
		const leadData: LeadType = {
			firstName: 'John',
			lastName: 'Doe',
			email: 'john.doe@example.com',
			phone: '+1-555-0123',
			company: 'Acme Corp',
			jobTitle: 'Software Engineer',
			source: 'https://example.com',
			scrapedAt: new Date(),
		};

		const lead = new Lead(leadData);

		expect(lead.firstName).toBe('John');
		expect(lead.lastName).toBe('Doe');
		expect(lead.email).toBe('john.doe@example.com');
		expect(lead.company).toBe('Acme Corp');
	});

	it('should validate that a lead has contact information', () => {
		const validLead = new Lead({
			email: 'test@example.com',
			source: 'test',
			scrapedAt: new Date(),
		});

		expect(validLead.isValid()).toBe(true);
	});

	it('should invalidate a lead without contact information', () => {
		const invalidLead = new Lead({
			firstName: 'John',
			company: 'Acme',
			source: 'test',
			scrapedAt: new Date(),
		});

		expect(invalidLead.isValid()).toBe(false);
	});

	it('should get full name correctly', () => {
		const lead1 = new Lead({
			firstName: 'John',
			lastName: 'Doe',
			email: 'john@example.com',
			source: 'test',
			scrapedAt: new Date(),
		});

		const lead2 = new Lead({
			fullName: 'Jane Smith',
			email: 'jane@example.com',
			source: 'test',
			scrapedAt: new Date(),
		});

		expect(lead1.getFullName()).toBe('John Doe');
		expect(lead2.getFullName()).toBe('Jane Smith');
	});

	it('should convert to JSON correctly', () => {
		const leadData: LeadType = {
			email: 'test@example.com',
			company: 'Test Corp',
			source: 'test',
			scrapedAt: new Date(),
		};

		const lead = new Lead(leadData);
		const json = lead.toJSON();

		expect(json).toHaveProperty('email', 'test@example.com');
		expect(json).toHaveProperty('company', 'Test Corp');
		expect(json).toHaveProperty('source', 'test');
	});
});
