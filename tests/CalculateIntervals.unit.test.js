const CalculateIntervals = require('../src/use-cases/CalculateIntervals');
const ProducerParser = require('../src/core/services/ProducerParser');
const IntervalCalculator = require('../src/core/services/IntervalCalculator');

describe('CalculateIntervals Unit Test', () => {
  let mockMovieRepository;
  let useCase;

  beforeEach(() => {
    mockMovieRepository = {
      findAllWinners: jest.fn()
    };
    useCase = new CalculateIntervals(mockMovieRepository);
  });

  it('should calculate the min and max intervals correctly from a mocked list', async () => {
    mockMovieRepository.findAllWinners.mockResolvedValue([
      { producers: 'Producer 1', year: 2000 },
      { producers: 'Producer 1', year: 2005 },
      { producers: 'Producer 2', year: 1990 },
      { producers: 'Producer 2', year: 2010 },
      { producers: 'Producer 3, Producer 4', year: 2015 }, 
      { producers: 'Producer 3', year: 2016 }
    ]);

    const result = await useCase.executeWithoutCache();

    expect(result.min[0].producer).toBe('Producer 3');
    expect(result.min[0].interval).toBe(1);

    expect(result.max[0].producer).toBe('Producer 2');
    expect(result.max[0].interval).toBe(20);
  });

  it('should handle complex producer strings with "and" and commas', async () => {
    mockMovieRepository.findAllWinners.mockResolvedValue([
      { producers: 'Producer A, Producer B and Producer C', year: 2000 },
      { producers: 'Producer A', year: 2001 }
    ]);

    const result = await useCase.executeWithoutCache();

    // Valida se o split por regex funcionou corretamente
    expect(result.min[0].producer).toBe('Producer A');
    expect(result.min[0].interval).toBe(1);
  });

  it('should return empty arrays when no winners found', async () => {
    mockMovieRepository.findAllWinners.mockResolvedValue([]);

    const result = await useCase.executeWithoutCache();

    expect(result.min).toEqual([]);
    expect(result.max).toEqual([]);
  });

  it('should handle single winner per producer', async () => {
    mockMovieRepository.findAllWinners.mockResolvedValue([
      { producers: 'Producer A', year: 2000 },
      { producers: 'Producer B', year: 2001 }
    ]);

    const result = await useCase.executeWithoutCache();

    expect(result.min).toEqual([]);
    expect(result.max).toEqual([]);
  });

  it('should throw error when repository is not provided', () => {
    expect(() => new CalculateIntervals(null)).toThrow('MovieRepository é obrigatório');
  });

  it('should use cache when enabled', async () => {
    mockMovieRepository.findAllWinners.mockResolvedValue([
      { producers: 'Producer 1', year: 2000 },
      { producers: 'Producer 1', year: 2005 }
    ]);

    // Primeira chamada - deve calcular
    const result1 = await useCase.execute();
    
    // Segunda chamada - deve usar cache
    const result2 = await useCase.execute();
    
    expect(result1).toEqual(result2);
    expect(result1.min[0].interval).toBe(5);
  });
});

describe('ProducerParser Unit Test', () => {
  it('should parse producers correctly', () => {
    const result = ProducerParser.parseProducers('Producer A, Producer B and Producer C');
    expect(result).toEqual(['Producer A', 'Producer B', 'Producer C']);
  });

  it('should handle empty or invalid input', () => {
    expect(ProducerParser.parseProducers('')).toEqual([]);
    expect(ProducerParser.parseProducers(null)).toEqual([]);
    expect(ProducerParser.parseProducers(undefined)).toEqual([]);
  });

  it('should filter invalid producer names', () => {
    const result = ProducerParser.parseProducers('Producer A, and, Producer B');
    expect(result).toEqual(['Producer A', 'Producer B']);
  });
});

describe('IntervalCalculator Unit Test', () => {
  it('should calculate intervals correctly', () => {
    const producerAwards = {
      'Producer A': [2000, 2005, 2010],
      'Producer B': [1990, 2010]
    };

    const result = IntervalCalculator.calculateIntervals(producerAwards);

    expect(result.min[0].interval).toBe(5);
    expect(result.max[0].interval).toBe(20);
  });

  it('should validate winners data', () => {
    const validData = [
      { year: 2000, producers: 'Producer A' },
      { year: 2001, producers: 'Producer B' }
    ];

    const invalidData = [
      { year: 'invalid', producers: 'Producer A' }
    ];

    expect(IntervalCalculator.validateWinnersData(validData)).toBe(true);
    expect(IntervalCalculator.validateWinnersData(invalidData)).toBe(false);
    expect(IntervalCalculator.validateWinnersData(null)).toBe(false);
  });
});