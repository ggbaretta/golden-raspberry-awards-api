const CsvLoader = require('../src/infrastructure/utils/CsvLoader');
const fs = require('fs');
const path = require('path');
const cacheManager = require('../src/infrastructure/cache/CacheManager');

// Mock dependencies
jest.mock('../src/infrastructure/db/MovieRepository');
jest.mock('../src/infrastructure/utils/logger');

describe('CsvLoader Unit Test', () => {
  const testCsvPath = path.join(__dirname, 'test-data.csv');
  
  afterAll(async () => {
    await cacheManager.shutdown();
  });
  
  beforeEach(() => {
    const csvContent = `year;title;studios;producers;winner
2020;Test Movie 1;Studio A;Producer A;yes
2021;Test Movie 2;Studio B;Producer B;no`;
    
    fs.writeFileSync(testCsvPath, csvContent);
  });

  afterEach(() => {
    if (fs.existsSync(testCsvPath)) {
      fs.unlinkSync(testCsvPath);
    }
  });

  it('should validate file existence', async () => {
    await expect(CsvLoader.validateFile('non-existent-file.csv'))
      .rejects.toThrow('CSV file not found');
  });

  it('should validate empty file', async () => {
    const emptyFile = path.join(__dirname, 'empty.csv');
    fs.writeFileSync(emptyFile, '');
    
    await expect(CsvLoader.validateFile(emptyFile))
      .rejects.toThrow('CSV file is empty');
    
    fs.unlinkSync(emptyFile);
  });

  it('should validate CSV row correctly', () => {
    const validRow = {
      year: '2020',
      title: 'Test Movie',
      producers: 'Producer A'
    };

    expect(() => CsvLoader.validateCsvRow(validRow)).not.toThrow();
  });

  it('should reject invalid CSV row', () => {
    const invalidRow = {
      year: 'invalid',
      title: 'Test Movie',
      producers: 'Producer A'
    };

    expect(() => CsvLoader.validateCsvRow(invalidRow))
      .toThrow('Invalid year');
  });

  it('should reject row with missing required fields', () => {
    const incompleteRow = {
      year: '2020',
      title: ''
    };

    expect(() => CsvLoader.validateCsvRow(incompleteRow))
      .toThrow('Missing required field');
  });
});