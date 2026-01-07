/**
 * Serviço responsável por parsing de strings de produtores
 */
class ProducerParser {
  /**
   * @param {string} producersString - String contendo nomes de produtores
   * @returns {Array<string>} Array de nomes limpos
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
   * @param {string} name - Nome do produtor
   * @returns {boolean} True se inválido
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
   * @param {string} name - Nome do produtor
   * @returns {string} Nome normalizado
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