#!/usr/bin/env node

/**
 * Script para testar manualmente todos os endpoints da API
 */

const http = require('http');

const BASE_URL = 'http://localhost:3000';

const endpoints = [
  {
    name: 'API Info',
    path: '/api/',
    method: 'GET'
  },
  {
    name: 'Health Check',
    path: '/api/health',
    method: 'GET'
  },
  {
    name: 'Intervals (Normal)',
    path: '/api/producers/intervals',
    method: 'GET'
  },
  {
    name: 'Intervals (No Cache)',
    path: '/api/producers/intervals?cache=false',
    method: 'GET'
  },
  {
    name: 'Intervals with Metrics',
    path: '/api/producers/intervals/metrics',
    method: 'GET'
  },
  {
    name: 'Cache Stats',
    path: '/api/cache/stats',
    method: 'GET'
  },
  {
    name: 'Clear Cache',
    path: '/api/cache',
    method: 'DELETE'
  }
];

async function testEndpoint(endpoint) {
  return new Promise((resolve) => {
    const startTime = Date.now();
    
    const options = {
      hostname: 'localhost',
      port: 3000,
      path: endpoint.path,
      method: endpoint.method,
      headers: {
        'Accept': 'application/json',
        'Accept-Encoding': 'gzip'
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        const duration = Date.now() - startTime;
        
        try {
          const jsonData = JSON.parse(data);
          resolve({
            success: true,
            statusCode: res.statusCode,
            duration,
            headers: res.headers,
            data: jsonData,
            dataSize: data.length
          });
        } catch (error) {
          resolve({
            success: false,
            statusCode: res.statusCode,
            duration,
            error: 'Invalid JSON response',
            rawData: data.substring(0, 200)
          });
        }
      });
    });

    req.on('error', (error) => {
      resolve({
        success: false,
        error: error.message,
        duration: Date.now() - startTime
      });
    });

    req.setTimeout(5000, () => {
      req.destroy();
      resolve({
        success: false,
        error: 'Timeout',
        duration: 5000
      });
    });

    req.end();
  });
}

async function runTests() {
  console.log('🧪 Testando todos os endpoints da API...\n');
  
  for (const endpoint of endpoints) {
    console.log(`📡 Testando: ${endpoint.name}`);
    console.log(`   ${endpoint.method} ${endpoint.path}`);
    
    const result = await testEndpoint(endpoint);
    
    if (result.success) {
      console.log(`   ✅ Status: ${result.statusCode}`);
      console.log(`   ⏱️  Tempo: ${result.duration}ms`);
      console.log(`   📦 Tamanho: ${result.dataSize} bytes`);
      
      if (result.headers['x-response-time']) {
        console.log(`   🕐 Response Time Header: ${result.headers['x-response-time']}`);
      }
      if (result.headers['x-cache-status']) {
        console.log(`   💾 Cache Status: ${result.headers['x-cache-status']}`);
      }
      if (result.headers['x-ratelimit-remaining']) {
        console.log(`   🚦 Rate Limit Remaining: ${result.headers['x-ratelimit-remaining']}`);
      }
      
      if (endpoint.path.includes('intervals') && !endpoint.path.includes('metrics')) {
        console.log(`   📊 Min Intervals: ${result.data.min?.length || 0}`);
        console.log(`   📊 Max Intervals: ${result.data.max?.length || 0}`);
      }
      
      if (endpoint.path.includes('health')) {
        console.log(`   🎬 Movies Loaded: ${result.data.moviesLoaded}`);
        console.log(`   💾 Cache Status: ${result.data.cache?.status}`);
      }
      
      if (endpoint.path.includes('cache/stats')) {
        const hitRate = result.data.cache?.totals?.hitRate || '0';
        console.log(`   📈 Cache Hit Rate: ${hitRate}%`);
      }
      
    } else {
      console.log(`   ❌ Erro: ${result.error}`);
      if (result.statusCode) {
        console.log(`   📄 Status: ${result.statusCode}`);
      }
      if (result.rawData) {
        console.log(`   📝 Response: ${result.rawData}...`);
      }
    }
    
    console.log('');
    
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  
  console.log('🎉 Testes concluídos!');
}

async function checkServer() {
  console.log('🔍 Verificando se o servidor está rodando...');
  
  const result = await testEndpoint({ path: '/api/', method: 'GET' });
  
  if (!result.success) {
    console.log('❌ Servidor não está rodando!');
    console.log('💡 Execute: npm start');
    process.exit(1);
  }
  
  console.log('✅ Servidor está rodando!\n');
}

async function main() {
  try {
    await checkServer();
    await runTests();
  } catch (error) {
    console.error('💥 Erro durante os testes:', error.message);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

module.exports = { testEndpoint, runTests };