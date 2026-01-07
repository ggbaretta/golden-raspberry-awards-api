# 🚀 Quick Reference - Golden Raspberry Awards API

## 📋 Resumo Executivo

**API RESTful profissional** implementando **Clean Architecture**, **Performance Optimization** e **Enterprise Patterns**.

### 🎯 Funcionalidades Principais
- ✅ **Cálculo de intervalos** entre prêmios de produtores
- ✅ **Cache em memória** com TTL automático
- ✅ **Rate limiting** por IP (Token Bucket)
- ✅ **Compressão gzip** automática
- ✅ **Logging estruturado** com métricas
- ✅ **Health checks** e monitoramento

---

## 🏗️ Arquitetura Rápida

```
📁 src/
├── 🏛️ core/                    # Domínio (Entities, Services, Interfaces)
│   ├── entities/Movie.js       # Entidade com validações
│   ├── services/               # Lógica de domínio pura
│   └── repositories/           # Interfaces/contratos
├── 🎯 use-cases/               # Casos de uso (Application Layer)
│   └── CalculateIntervals.js   # Orquestra cálculo de intervalos
└── 🌐 infrastructure/          # Frameworks & Drivers
    ├── http/                   # Express, Controllers, Routes
    ├── db/                     # SQLite, Repositories
    ├── cache/                  # Cache Manager, Memory Cache
    ├── middleware/             # Rate Limiter, Error Handler
    └── utils/                  # CSV Loader, Logger
```

---

## 🚀 Comandos Essenciais

```bash
# Desenvolvimento
npm install                    # Instalar dependências
npm start                     # Iniciar servidor
npm test                      # Executar todos os testes

# Testes específicos
npm run test:unit             # Apenas testes unitários
npm run test:performance      # Apenas testes de performance
npm run test:endpoints        # Testar endpoints manualmente
npm run test:load             # Teste de carga básico

# Produção
NODE_ENV=production npm start # Servidor de produção
```

---

## 🌐 Endpoints da API

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| `GET` | `/api/` | Informações da API |
| `GET` | `/api/producers/intervals` | **Intervalos de prêmios** |
| `GET` | `/api/producers/intervals/metrics` | Intervalos + métricas |
| `GET` | `/api/health` | Health check completo |
| `GET` | `/api/cache/stats` | Estatísticas de cache |
| `DELETE` | `/api/cache` | Limpar cache |
| `GET` | `/api-docs` | Documentação Swagger |

---

## 📊 Headers de Performance

```http
X-Response-Time: 15ms          # Tempo de resposta
X-Cache-Status: hit            # Status do cache
X-RateLimit-Remaining: 95      # Rate limit restante
Content-Encoding: gzip         # Compressão ativa
```

---

## 🧪 Testando Performance

### **Teste Básico**
```bash
curl -w "Time: %{time_total}s\n" http://localhost:3000/api/producers/intervals
```

### **Teste com Métricas**
```bash
curl http://localhost:3000/api/producers/intervals/metrics | jq '.performance'
```

### **Cache Stats**
```bash
curl http://localhost:3000/api/cache/stats | jq '.cache.totals.hitRate'
```

### **Health Check**
```bash
curl http://localhost:3000/api/health | jq '.status'
```

---

## 🎯 Principais Classes

### **Core Domain**
- `Movie` → Entidade com validações de domínio
- `ProducerParser` → Parsing de strings de produtores  
- `IntervalCalculator` → Cálculos matemáticos puros
- `IMovieRepository` → Interface para repositórios

### **Use Cases**
- `CalculateIntervals` → Orquestra cálculo com cache

### **Infrastructure**
- `CacheManager` → Gerencia múltiplos caches (Singleton)
- `MemoryCache` → Cache em memória com TTL
- `TokenBucketRateLimiter` → Rate limiting por IP
- `ProducerController` → Controller REST
- `SqliteMovieRepository` → Implementação do repositório

---

## ⚡ Performance Esperada

| Métrica | Primeira Req | Req Subsequentes |
|---------|--------------|------------------|
| **Tempo** | 5-15ms | 1-5ms |
| **Cache** | Miss | Hit (>90%) |
| **Compressão** | ~60% redução | ~60% redução |
| **Rate Limit** | 100 req/min | 100 req/min |

---

## 🔧 Configuração via Environment

```bash
# Performance
CACHE_ENABLED=true
CACHE_TTL=300
COMPRESSION_ENABLED=true

# Rate Limiting  
RATE_LIMIT_ENABLED=true
RATE_LIMIT_MAX=100
RATE_LIMIT_REFILL=10

# Logging
LOG_LEVEL=info
NODE_ENV=production
```

---

## 🎯 Padrões Implementados

### **Arquiteturais**
- ✅ **Clean Architecture** (3 camadas)
- ✅ **SOLID Principles** (todos os 5)
- ✅ **Domain-Driven Design**

### **Design Patterns**
- ✅ **Repository Pattern** (abstração de dados)
- ✅ **Strategy Pattern** (cache implementations)
- ✅ **Singleton Pattern** (cache manager)
- ✅ **Factory Pattern** (rate limiter)
- ✅ **Dependency Injection** (use cases)

### **Performance Patterns**
- ✅ **Cache-Aside** (getOrSet pattern)
- ✅ **Token Bucket** (rate limiting)
- ✅ **Batch Processing** (CSV loading)
- ✅ **Graceful Shutdown** (resource cleanup)

---

## 🚨 Troubleshooting

### **Cache não funciona**
```bash
# Verificar se está habilitado
curl http://localhost:3000/api/cache/stats

# Limpar cache
curl -X DELETE http://localhost:3000/api/cache
```

### **Rate limit atingido**
```bash
# Verificar headers
curl -I http://localhost:3000/api/producers/intervals

# Aguardar reset ou aumentar limite
```

### **Performance lenta**
```bash
# Verificar métricas
curl http://localhost:3000/api/producers/intervals/metrics

# Verificar logs
tail -f logs/combined.log
```

---

## 📚 Documentação Completa

- `COMPLETE_DOCUMENTATION.md` → **Documentação linha por linha**
- `ARCHITECTURE.md` → Detalhes da arquitetura
- `README.md` → Visão geral do projeto
- `/api-docs` → Swagger interativo

---

## 🎉 Resultado Final

**API de nível enterprise** com:
- 🚀 **Performance otimizada** (cache + compression)
- 🛡️ **Proteção contra abuse** (rate limiting)
- 📊 **Observabilidade completa** (logs + métricas)
- 🧪 **Cobertura de testes** (unit + integration)
- 🏗️ **Arquitetura limpa** (SOLID + Clean Architecture)

**Pronta para produção!** ✨