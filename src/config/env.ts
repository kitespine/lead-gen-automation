import { config } from 'dotenv';
import { z } from 'zod';

config();

const envSchema = z.object({
	NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
	LOG_LEVEL: z.enum(['error', 'warn', 'info', 'debug']).default('info'),
	SCRAPER_TIMEOUT: z.coerce.number().default(30000),
	SCRAPER_MAX_RETRIES: z.coerce.number().default(3),
	SCRAPER_CONCURRENT_LIMIT: z.coerce.number().default(5),
	SCRAPER_USER_AGENT: z.string().default('Mozilla/5.0 (Windows NT 10.0; Win64; x64)'),
	RATE_LIMIT_REQUESTS: z.coerce.number().default(10),
	RATE_LIMIT_WINDOW_MS: z.coerce.number().default(60000),
	PROXY_ENABLED: z.coerce.boolean().default(false),
	PROXY_HOST: z.string().optional(),
	PROXY_PORT: z.coerce.number().optional(),
	EXPORT_FORMAT: z.enum(['csv', 'json', 'xlsx']).default('csv'),
	EXPORT_PATH: z.string().default('./data/exports'),
});

export type Env = z.infer<typeof envSchema>;

const parseEnv = (): Env => {
	try {
		return envSchema.parse(process.env);
	} catch (error) {
		if (error instanceof z.ZodError) {
			console.error('Environment validation failed:');
			error.errors.forEach(err => {
				console.error(`  ${err.path.join('.')}: ${err.message}`);
			});
		}
		throw new Error('Invalid environment configuration');
	}
};

export const env = parseEnv();
