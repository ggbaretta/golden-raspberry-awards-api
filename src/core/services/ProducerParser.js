/**
 * Service responsible for parsing producer strings
 */
class ProducerParser {
  /**
   * @param {string} producersString - String containing producer names
   * @returns {Array<string>} Array of cleaned names
   */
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

  /**
   * @param {string} name - Producer name
   * @returns {boolean} True if invalid
   */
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

  /**
   * @param {string} name - Producer name
   * @returns {string} Normalized name
   */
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