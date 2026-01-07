#!/usr/bin/env node

const http = require('http');
const https = require('https');
const { URL } = require('url');

class PerformanceTester {
  constructor(options = {}) {
    this.baseUrl = options.url || 'http://localhost:3000';
    this.totalRequests = options.requests || 100;
    this.concurrentRequests = options.concurrent || 10;
    this.results = [];
    this.errors = [];
  }

  async runTest() {
    console.log('🚀 Iniciando teste de performance...');
    console.log(`📊 Configuração:`);
    console.log(`   - URL: ${this.baseUrl}`);
    console.log(`   - Total de requisições: ${this.totalRequests}`);
    console.log(`   - Requisições concorrentes: ${this.concurrentRequests}`);
    console.log('');

    const startTime = Date.now();

    const batches = Math.ceil(this.totalRequests / this.concurrentRequests);
    
    for (let batch = 0; batch < batches; batch++) {
      const batchStart = batch * this.concurrentRequests;
      const batchEnd = Math.min(batchStart + this.concurrentRequests, this.totalRequests);
      const batchSize = batchEnd - batchStart;

      console.log(`📦 Executando lote ${batch + 1}/${batches} (${batchSize} requisições)...`);

      const promises = [];
      for (let i = 0; i < batchSize; i++) {
        promises.push(this.makeRequest('/api/producers/intervals'));
      }

      await Promise.allSettled(promises);
    }

    const totalTime = Date.now() - startTime;
    this.printResults(totalTime);
  }

  async makeRequest(endpoint) {
    return new Promise((resolve) => {
      const url = new URL(endpoint, this.baseUrl);
      const client = url.protocol === 'https:' ? https : http;
      
      const startTime = Date.now();
      
      const req = client.request(url, (res) => {
        let data = '';
        
        res.on('data', (chunk) => {
          data += chunk;
        });
        
        res.on('end', () => {
          const endTime = Date.now();
          const duration = endTime - startTime;
          
          const result = {
            statusCode: res.statusCode,
            duration,
            responseSize: data.length,
            headers: {
              responseTime: res.headers['x-response-time'],
              cacheStatus: res.headers['x-cache-status'],
              rateLimitRemaining: res.headers['x-ratelimit-remaining']
            },
            timestamp: endTime
          };

          if (res.statusCode >= 200 && res.statusCode < 300) {
            this.results.push(result);
          } else {
            this.errors.push({
              ...result,
              error: `HTTP ${res.statusCode}`
            });
          }
          
          resolve(result);
        });
      });

      req.on('error', (error) => {
        const duration = Date.now() - startTime;
        this.errors.push({
          error: error.message,
          duration,
          timestamp: Date.now()
        });
        resolve(null);
      });

      req.setTimeout(10000, () => {
        req.destroy();
        this.errors.push({
          error: 'Timeout',
          duration: 10000,
          timestamp: Date.now()
        });
        resolve(null);
      });

      req.end();
    });
  }

  printResults(totalTime) {
    console.log('\n📈 RESULTADOS DO TESTE DE PERFORMANCE');
    console.log('=====================================');
    
    if (this.results.length === 0) {
      console.log('❌ Nenhuma requisição bem-sucedida!');
      return;
    }

    const durations = this.results.map(r => r.duration);
    const responseSizes = this.results.map(r => r.responseSize);
    
    const stats = {
      total: this.results.length,
      errors: this.errors.length,
      successRate: (this.results.length / (this.results.length + this.errors.length) * 100).toFixed(2),
      
      avgDuration: this.average(durations).toFixed(2),
      minDuration: Math.min(...durations),
      maxDuration: Math.max(...durations),
      p50Duration: this.percentile(durations, 50).toFixed(2),
      p95Duration: this.percentile(durations, 95).toFixed(2),
      p99Duration: this.percentile(durations, 99).toFixed(2),
      
      requestsPerSecond: (this.results.length / (totalTime / 1000)).toFixed(2),
      totalTime: totalTime,
      
      avgResponseSize: this.average(responseSizes).toFixed(0),
      totalDataTransferred: responseSizes.reduce((a, b) => a + b, 0)
    };

    console.log(`✅ Requisições bem-sucedidas: ${stats.total}`);
    console.log(`❌ Erros: ${stats.errors}`);
    console.log(`📊 Taxa de sucesso: ${stats.successRate}%`);
    console.log('');
    
    console.log('⏱️  TEMPOS DE RESPOSTA:');
    console.log(`   Média: ${stats.avgDuration}ms`);
    console.log(`   Mínimo: ${stats.minDuration}ms`);
    console.log(`   Máximo: ${stats.maxDuration}ms`);
    console.log(`   P50 (mediana): ${stats.p50Duration}ms`);
    console.log(`   P95: ${stats.p95Duration}ms`);
    console.log(`   P99: ${stats.p99Duration}ms`);
    console.log('');
    
    console.log('🚀 THROUGHPUT:');
    console.log(`   Requisições/segundo: ${stats.requestsPerSecond}`);
    console.log(`   Tempo total: ${stats.totalTime}ms`);
    console.log('');
    
    console.log('📦 DADOS TRANSFERIDOS:');
    console.log(`   Tamanho médio da resposta: ${stats.avgResponseSize} bytes`);
    console.log(`   Total transferido: ${(stats.totalDataTransferred / 1024).toFixed(2)} KB`);
    console.log('');

    this.analyzeCachePerformance();
    
    this.analyzeRateLimiting();

    if (this.errors.length > 0) {
      console.log('❌ ERROS ENCONTRADOS:');
      const errorTypes = {};
      this.errors.forEach(error => {
        errorTypes[error.error] = (errorTypes[error.error] || 0) + 1;
      });
      
      Object.entries(errorTypes).forEach(([error, count]) => {
        console.log(`   ${error}: ${count} ocorrências`);
      });
    }
  }

  analyzeCachePerformance() {
    const cacheHits = this.results.filter(r => 
      r.headers.responseTime && parseInt(r.headers.responseTime) < 10
    ).length;
    
    if (cacheHits > 0) {
      console.log('💾 ANÁLISE DE CACHE:');
      console.log(`   Possíveis cache hits: ${cacheHits}/${this.results.length}`);
      console.log(`   Taxa de cache hit estimada: ${(cacheHits / this.results.length * 100).toFixed(2)}%`);
      console.log('');
    }
  }

  analyzeRateLimiting() {
    const rateLimitData = this.results
      .map(r => r.headers.rateLimitRemaining)
      .filter(r => r !== undefined)
      .map(r => parseInt(r));

    if (rateLimitData.length > 0) {
      console.log('🚦 ANÁLISE DE RATE LIMITING:');
      console.log(`   Rate limit inicial: ${Math.max(...rateLimitData)}`);
      console.log(`   Rate limit final: ${Math.min(...rateLimitData)}`);
      console.log(`   Tokens consumidos: ${Math.max(...rateLimitData) - Math.min(...rateLimitData)}`);
      console.log('');
    }
  }

  average(arr) {
    return arr.reduce((a, b) => a + b, 0) / arr.length;
  }

  percentile(arr, p) {
    const sorted = arr.slice().sort((a, b) => a - b);
    const index = Math.ceil((p / 100) * sorted.length) - 1;
    return sorted[index];
  }
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const options = {};

  args.forEach(arg => {
    if (arg.startsWith('--requests=')) {
      options.requests = parseInt(arg.split('=')[1]);
    } else if (arg.startsWith('--concurrent=')) {
      options.concurrent = parseInt(arg.split('=')[1]);
    } else if (arg.startsWith('--url=')) {
      options.url = arg.split('=')[1];
    }
  });

  const tester = new PerformanceTester(options);
  tester.runTest().catch(console.error);
}

module.exports = PerformanceTester;