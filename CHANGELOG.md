# Changelog

Todas as mudanças notáveis neste projeto serão documentadas neste arquivo.

O formato é baseado em [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
e este projeto adere ao [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.1.0] - 2026-01-06

### ✨ Adicionado
- **Sistema de Cache Avançado**
  - Cache em memória com TTL automático
  - Cache Manager centralizado com múltiplos caches
  - Invalidação inteligente por padrões
  - Estatísticas de hit rate em tempo real

- **Rate Limiting Profissional**
  - Algoritmo Token Bucket para controle flexível
  - Rate limiting por IP com headers informativos
  - Cleanup automático de buckets antigos
  - Configuração via environment variables

- **Otimizações de Performance**
  - Compressão gzip automática para responses > 1KB
  - Headers de segurança básicos
  - Métricas de response time automáticas
  - Monitoramento de uso de memória

- **Novos Endpoints**
  - `GET /api/producers/intervals/metrics` - Métricas detalhadas
  - `GET /api/cache/stats` - Estatísticas de cache
  - `DELETE /api/cache` - Limpeza de cache
  - `GET /api/health` - Health check expandido

- **Testes de Performance**
  - Testes unitários para cache e rate limiting
  - Testes de integração para performance
  - Scripts de teste de carga automatizados
  - Validação de compressão e headers

### 🔧 Melhorado
- **Arquitetura Clean Architecture**
  - Separação clara de responsabilidades
  - Dependency Injection adequada
  - Interfaces bem definidas

- **Error Handling Robusto**
  - Middleware centralizado com contexto
  - Logging estruturado com níveis
  - Tratamento específico por tipo de erro

- **Observabilidade**
  - Logging estruturado com Winston
  - Métricas de performance automáticas
  - Health checks detalhados

### 📚 Documentação
- Documentação completa linha por linha
- Referência rápida para desenvolvimento
- Arquitetura detalhada com padrões
- Scripts de teste automatizados

## [1.0.0] - 2026-01-06

### ✨ Adicionado
- **API RESTful Básica**
  - Endpoint principal `/api/producers/intervals`
  - Cálculo de intervalos entre prêmios consecutivos
  - Documentação Swagger interativa

- **Clean Architecture**
  - Camada Core com entidades e serviços
  - Camada Use Cases para lógica de aplicação
  - Camada Infrastructure para frameworks

- **Banco de Dados**
  - SQLite em memória para desenvolvimento
  - Repositório com padrão Repository
  - Carregamento automático de CSV

- **Testes Completos**
  - Testes unitários com Jest
  - Testes de integração end-to-end
  - Cobertura de código configurada

- **Funcionalidades Base**
  - Carregamento de CSV com validações
  - Parsing de produtores com regex
  - Cálculo matemático de intervalos
  - Error handling centralizado

### 🛠️ Tecnologias
- Node.js 16+
- Express.js 5.x
- SQLite3 (in-memory)
- Knex.js para queries
- Jest para testes
- Winston para logging
- Swagger para documentação