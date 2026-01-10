class ProducerParser {
  static parseProducers(producersString) {
    if (!producersString || typeof producersString !== 'string') {
      return [];
    }

    return producersString
      .split(/, | and /g)
      .map(name => name.trim())
      .filter(name => name.length > 0)
      .filter(name => !ProducerParser.isInvalidProducerName(name));
  }

  static isInvalidProducerName(name) {
    const invalidPatterns = [
      /^and$/i,
      /^&$/,
      /^\s*$/,
      /^unknown$/i,
      /^n\/a$/i
    ];

    return invalidPatterns.some(pattern => pattern.test(name));
  }

  static normalizeName(name) {
    return name
      .trim()
      .replace(/\s+/g, ' ')
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  }
}

module.exports = ProducerParser;