class MemoryCache {
  constructor() {
    this.cache = new Map();
    this.timers = new Map();
    
    this.cleanupInterval = setInterval(() => {
      this.cleanup();
    }, 60000); 
  }

  async get(key) {
    const item = this.cache.get(key);
    
    if (!item) {
      return null;
    }

    if (Date.now() > item.expiry) {
      this.delete(key);
      return null;
    }

    return item.value;
  }

  async set(key, value, ttl = 300) {
    const expiry = Date.now() + (ttl * 1000);
    
    if (this.timers.has(key)) {
      clearTimeout(this.timers.get(key));
    }

    this.cache.set(key, {
      value: JSON.parse(JSON.stringify(value)), 
      expiry,
      createdAt: Date.now()
    });

    const timer = setTimeout(() => {
      this.delete(key);
    }, ttl * 1000);

    this.timers.set(key, timer);
    return true;
  }

  async delete(key) {
    if (this.timers.has(key)) {
      clearTimeout(this.timers.get(key));
      this.timers.delete(key);
    }

    return this.cache.delete(key);
  }

  async clear() {
    for (const timer of this.timers.values()) {
      clearTimeout(timer);
    }
    
    this.timers.clear();
    this.cache.clear();
    return true;
  }

  size() {
    return this.cache.size;
  }

  keys() {
    return Array.from(this.cache.keys());
  }

  cleanup() {
    const now = Date.now();
    let cleaned = 0;

    for (const [key, item] of this.cache.entries()) {
      if (now > item.expiry) {
        this.delete(key);
        cleaned++;
      }
    }

    if (cleaned > 0) {
      console.log(`Cache cleanup: ${cleaned} chaves expiradas removidas`);
    }
  }

  getInfo() {
    const items = Array.from(this.cache.values());
    const now = Date.now();
    
    return {
      totalKeys: this.cache.size,
      activeTimers: this.timers.size,
      expiredKeys: items.filter(item => now > item.expiry).length,
      memoryUsage: this.estimateMemoryUsage()
    };
  }

  estimateMemoryUsage() {
    let size = 0;
    for (const [key, item] of this.cache.entries()) {
      size += key.length * 2; 
      size += JSON.stringify(item.value).length * 2;
      size += 24;
    }
    return `${(size / 1024).toFixed(2)} KB`;
  }

  destroy() {
    clearInterval(this.cleanupInterval);
    this.clear();
  }
}

module.exports = MemoryCache;