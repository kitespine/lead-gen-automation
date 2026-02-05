module.exports = {
	preset: 'ts-jest',
	testEnvironment: 'node',
	roots: ['<rootDir>/tests', '<rootDir>/src'],
	testMatch: ['**/*.test.ts', '**/*.spec.ts'],
	moduleFileExtensions: ['ts', 'js', 'json'],
	collectCoverageFrom: [
		'src/**/*.ts',
		'!src/**/*.d.ts',
		'!src/**/*.test.ts',
		'!src/**/*.spec.ts',
	],
	coverageDirectory: 'coverage',
	coverageReporters: ['text', 'lcov', 'html'],
	moduleNameMapper: {
		'^@/(.*)$': '<rootDir>/src/$1',
		'^@scrapers/(.*)$': '<rootDir>/src/scrapers/$1',
		'^@models/(.*)$': '<rootDir>/src/models/$1',
		'^@utils/(.*)$': '<rootDir>/src/utils/$1',
		'^@config/(.*)$': '<rootDir>/src/config/$1',
		'^@services/(.*)$': '<rootDir>/src/services/$1',
		'^@interfaces/(.*)$': '<rootDir>/src/interfaces/$1',
	},
};
