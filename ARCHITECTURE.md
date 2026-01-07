# Arquitetura do Projeto - Golden Raspberry Awards API

## Visão Geral

Este projeto implementa uma API RESTful seguindo os princípios de **Clean Architecture**, **SOLID** e **Domain-Driven Design (DDD)**, demonstrando práticas de desenvolvimento de nível sênior.

## Estrutura de Camadas

### 1. **Core (Domínio)**
- **Entities**: Regras de negócio e validações (`Movie.js`)
- **Repositories**: Interfaces/contratos (`IMovieRepository.js`)
- **Services**: Lógica de domínio pura (`ProducerParser.js`, `IntervalCalculator.js`)
- **Errors**: Exceções de domínio (`AppError.js`)

### 2. **Use Cases (Aplicação)**
- **CalculateIntervals**: Orquestra a lógica de cálculo de intervalos
- Implementa o padrão Command/Query

### 3. **Infrastructure (Infraestrutura)**
- **Database**: Implementações concretas de repositórios
- **HTTP**: Controllers, rotas, middlewares
- **Utils**: Utilitários técnicos (CSV, logging)

### 4. **Configuration**
- Configurações centralizadas e environment-aware

## Princípios Aplicados

### Clean Architecture
- **Dependency Rule**: Dependências apontam sempre para dentro
- **Separation of Concerns**: Cada camada tem responsabilidade única
- **Testability**: Core isolado de frameworks externos

### SOLID Principles

#### Single Responsibility Principle (SRP)
- `Movie`: Apenas validação e comportamentos de filme
- `ProducerParser`: Apenas parsing de produtores
- `IntervalCalculator`: Apenas cálculos de intervalos

#### Open/Closed Principle (OCP)
- `IMovieRepository`: Interface permite extensão sem modificação
- Novos repositórios podem ser adicionados sem alterar use cases

#### Liskov Substitution Principle (LSP)
- `SqliteMovieRepository` pode ser substituído por qualquer implementação de `IMovieRepository`

#### Interface Segregation Principle (ISP)
- Interfaces específicas e focadas
- Clientes não dependem de métodos que não usam

#### Dependency Inversion Principle (DIP)
- Use cases dependem de abstrações (`IMovieRepository`)
- Implementações concretas são injetadas

## Padrões de Design Implementados

### Repository Pattern
```javascript
// Interface
class IMovieRepository {
  async findAllWinners() { /* contract */ }
}

// Implementação
class SqliteMovieRepository extends IMovieRepository {
  async findAllWinners() { /* implementation */ }
}
```

### Dependency Injection
```javascript
class CalculateIntervals {
  constructor(movieRepository) { // Injeção via construtor
    this.movieRepository = movieRepository;
  }
}
```

### Service Layer
```javascript
// Serviços de domínio puros
class ProducerParser {
  static parseProducers(producersString) { /* pure logic */ }
}
```

### Error Handling Strategy
```javascript
// Hierarquia de erros customizada
class AppError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
  }
}
```

## Qualidade e Testabilidade

### Cobertura de Testes
- **Unit Tests**: Testam lógica isolada com mocks
- **Integration Tests**: Testam fluxo completo end-to-end
- **Entity Tests**: Validam regras de negócio

### Logging Estruturado
```javascript
logger.info('Operação realizada', {
  duration: 150,
  recordsProcessed: 1000,
  context: 'csv-loading'
});
```

### Validação Robusta
- Validação na entidade (domain level)
- Validação no controller (presentation level)
- Validação no CSV loader (infrastructure level)

## Configuração e Environment

### Configuração Centralizada
```javascript
// config/index.js
module.exports = {
  port: process.env.PORT || 3000,
  database: { /* config */ },
  csv: { /* config */ }
};
```

### Environment Awareness
- Desenvolvimento vs Produção
- Logging adaptativo
- Error handling contextual

## Escalabilidade e Manutenibilidade

### Extensibilidade
- Novos repositórios (PostgreSQL, MongoDB)
- Novos use cases
- Novos parsers de dados

### Performance
- Índices de banco otimizados
- Processamento em lotes
- Logging de performance

### Monitoramento
- Health checks
- Métricas de performance
- Error tracking

## Compliance e Boas Práticas

### Security
- Input validation
- Error sanitization
- Graceful shutdown

### Observability
- Structured logging
- Health endpoints
- Performance metrics

### Documentation
- API documentation (Swagger)
- Architecture documentation
- Code comments

## Próximos Passos (Roadmap)

1. **Cache Layer**: Redis para otimização
2. **Rate Limiting**: Proteção contra abuse
3. **Authentication**: JWT/OAuth2
4. **Metrics**: Prometheus/Grafana
5. **CI/CD**: Pipeline automatizado
6. **Docker**: Containerização
7. **API Versioning**: Versionamento semântico

Esta arquitetura demonstra maturidade técnica e prepara o projeto para crescimento e manutenção de longo prazo.