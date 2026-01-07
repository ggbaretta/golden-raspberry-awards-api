# 🏆 Golden Raspberry Awards API - Enterprise Edition

<div align="center">

![Node.js](https://img.shields.io/badge/Node.js-16+-green.svg)
![Express](https://img.shields.io/badge/Express-5.x-blue.svg)
![SQLite](https://img.shields.io/badge/SQLite-In--Memory-orange.svg)
![Jest](https://img.shields.io/badge/Jest-Testing-red.svg)
![Clean Architecture](https://img.shields.io/badge/Architecture-Clean-purple.svg)

**API RESTful profissional implementando Clean Architecture, SOLID principles e otimizações de performance de nível enterprise.**

[🚀 Demo](#-quick-start) • [📚 Documentação](#-documentação) • [🧪 Testes](#-testes) • [⚡ Performance](#-performance)

</div>

---

## 🎯 **Visão Geral**

Esta API RESTful possibilita a leitura e análise da lista de indicados e vencedores da categoria **Pior Filme do Golden Raspberry Awards**. O projeto foi desenvolvido com foco em **Clean Architecture**, **princípios SOLID** e **alta performance**.

### ✨ **Diferenciais Técnicos**

- 🏗️ **Clean Architecture** com separação clara de responsabilidades
- 🚀 **Performance Otimizada** com cache em memória e compressão
- 🛡️ **Rate Limiting** inteligente com algoritmo Token Bucket
- 📊 **Observabilidade Completa** com logging estruturado e métricas
- 🧪 **Cobertura de Testes** abrangente (unitários + integração + performance)
- 🔧 **Dependency Injection** para alta testabilidade
- 📈 **Monitoramento** em tempo real com health checks

---

## 🚀 **Quick Start**

```bash
# Clone o repositório
git clone https://github.com/seu-usuario/golden-raspberry-awards-api.git
cd golden-raspberry-awards-api

# Instale as dependências
npm install

# Execute os testes
npm test

# Inicie o servidor
npm start
```

🎉 **Pronto!** A API estará rodando em `http://localhost:3000`

- 📖 **Documentação Interativa:** http://localhost:3000/api-docs
- 🏆 **Endpoint Principal:** http://localhost:3000/api/producers/intervals
- 💚 **Health Check:** http://localhost:3000/api/health

---

## 🌐 **Endpoints da API**

| Método | Endpoint | Descrição | Cache |
|--------|----------|-----------|-------|
| `GET` | `/api/producers/intervals` | **Intervalos entre prêmios consecutivos** | ✅ |
| `GET` | `/api/producers/intervals/metrics` | Intervalos + métricas de performance | ❌ |
| `GET` | `/api/health` | Health check com estatísticas | ❌ |
| `GET` | `/api/cache/stats` | Estatísticas do sistema de cache | ❌ |
| `DELETE` | `/api/cache` | Limpar cache (útil para debug) | ❌ |

### 📋 **Exemplo de Resposta**

```json
{
  "min": [
    {
      "producer": "Joel Silver",
      "interval": 1,
      "previousWin": 1990,
      "followingWin": 1991
    }
  ],
  "max": [
    {
      "producer": "Matthew Vaughn",
      "interval": 13,
      "previousWin": 2002,
      "followingWin": 2015
    }
  ]
}
```

---

## 🏗️ **Arquitetura**

```
┌─────────────────────────────────────────────────────────────┐
│                    CLEAN ARCHITECTURE                        │
├─────────────────────────────────────────────────────────────┤
│  🌐 Infrastructure (Express, SQLite, Cache, Utils)         │
├─────────────────────────────────────────────────────────────┤
│  🎯 Use Cases (CalculateIntervals)                         │
├─────────────────────────────────────────────────────────────┤
│  🏛️ Core (Entities, Services, Repositories, Errors)        │
└─────────────────────────────────────────────────────────────┘
```

### 🎯 **Princípios SOLID Aplicados**

- ✅ **SRP**: Cada classe tem uma responsabilidade única
- ✅ **OCP**: Extensível sem modificar código existente
- ✅ **LSP**: Implementações substituíveis via interfaces
- ✅ **ISP**: Interfaces específicas e focadas
- ✅ **DIP**: Dependências apontam para abstrações

---

## ⚡ **Performance**

### 🚀 **Otimizações Implementadas**

| Funcionalidade | Benefício | Implementação |
|----------------|-----------|---------------|
| **Cache em Memória** | 70-80% redução no tempo | TTL automático + invalidação inteligente |
| **Compressão Gzip** | 60% redução no tamanho | Automática para responses > 1KB |
| **Rate Limiting** | Proteção contra abuse | Token Bucket (100 req/min por IP) |
| **Índices de DB** | Queries otimizadas | Índices compostos em campos críticos |
| **Batch Processing** | Carregamento eficiente | Processamento em lotes de 100 registros |

### 📊 **Métricas Esperadas**

```
Primeira requisição:  5-15ms  (cache miss)
Requisições seguintes: 1-5ms   (cache hit >90%)
Throughput:           100+ req/s
Compressão:           ~60% redução
Rate Limit:           100 req/min por IP
```

---

## 🧪 **Testes**

### 🎯 **Estratégia de Testes**

```bash
# Todos os testes
npm test

# Apenas testes unitários
npm run test:unit

# Apenas testes de integração  
npm run test:integration

# Testes de performance
npm run test:performance

# Cobertura de código
npm run test:coverage

# Teste manual de endpoints
npm run test:endpoints

# Teste de carga
npm run test:load
```

### 📈 **Cobertura Atual**

- ✅ **Testes Unitários**: Entities, Services, Use Cases
- ✅ **Testes de Integração**: Fluxo end-to-end completo
- ✅ **Testes de Performance**: Cache, Rate Limiting, Compressão
- ✅ **Testes de Carga**: Throughput e latência

---

## 🛠️ **Tecnologias**

### 🔧 **Stack Principal**

- **Runtime:** Node.js 16+
- **Framework:** Express.js 5.x
- **Banco:** SQLite3 (In-memory)
- **Query Builder:** Knex.js
- **Testes:** Jest + Supertest
- **Documentação:** Swagger/OpenAPI 3.0

### 📦 **Dependências Principais**

```json
{
  "express": "^5.2.1",
  "knex": "^3.1.0", 
  "sqlite3": "^5.1.7",
  "compression": "^1.8.1",
  "winston": "^3.19.0",
  "csv-parser": "^3.2.0"
}
```

---

## 🚀 **Deploy e Configuração**

### 🌍 **Variáveis de Ambiente**

```bash
# Servidor
PORT=3000
NODE_ENV=production

# Cache
CACHE_ENABLED=true
CACHE_TTL=600
INTERVALS_CACHE_TTL=1800

# Rate Limiting
RATE_LIMIT_ENABLED=true
RATE_LIMIT_MAX=100
RATE_LIMIT_REFILL=10

# Performance
COMPRESSION_ENABLED=true
COMPRESSION_LEVEL=6

# Logging
LOG_LEVEL=info
```

## 📚 **Documentação**

- 📖 **[Documentação Completa](COMPLETE_DOCUMENTATION.md)** - Explicação linha por linha
- 🚀 **[Referência Rápida](QUICK_REFERENCE.md)** - Comandos e endpoints essenciais  
- 🏗️ **[Arquitetura Detalhada](ARCHITECTURE.md)** - Padrões e princípios
- 🌐 **[Swagger UI](http://localhost:3000/api-docs)** - Documentação interativa

---

## 🤝 **Contribuição**

### 🔄 **Workflow de Desenvolvimento**

1. **Fork** o repositório
2. **Clone** sua fork localmente
3. **Crie** uma branch para sua feature (`git checkout -b feature/nova-funcionalidade`)
4. **Implemente** seguindo os padrões do projeto
5. **Execute** todos os testes (`npm test`)
6. **Commit** suas mudanças (`git commit -m 'feat: adiciona nova funcionalidade'`)
7. **Push** para sua branch (`git push origin feature/nova-funcionalidade`)
8. **Abra** um Pull Request

### 📋 **Padrões de Commit**

```
feat: nova funcionalidade
fix: correção de bug
docs: atualização de documentação
style: formatação de código
refactor: refatoração sem mudança de funcionalidade
test: adição ou correção de testes
chore: tarefas de manutenção
```
