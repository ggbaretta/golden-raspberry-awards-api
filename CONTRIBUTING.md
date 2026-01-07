# 🤝 Guia de Contribuição

Obrigado por considerar contribuir para o **Golden Raspberry Awards API**! Este documento fornece diretrizes para contribuições.

## 📋 **Código de Conduta**

Este projeto adere a um código de conduta. Ao participar, você deve manter um ambiente respeitoso e inclusivo.

## 🚀 **Como Contribuir**

### **1. Reportar Bugs**

Antes de reportar um bug:
- ✅ Verifique se já não existe uma issue similar
- ✅ Teste com a versão mais recente
- ✅ Inclua informações do ambiente (Node.js, OS, etc.)

**Template para Bug Report:**
```markdown
**Descrição do Bug**
Descrição clara e concisa do problema.

**Passos para Reproduzir**
1. Execute '...'
2. Faça '...'
3. Veja o erro

**Comportamento Esperado**
O que deveria acontecer.

**Screenshots/Logs**
Se aplicável, adicione screenshots ou logs.

**Ambiente:**
- OS: [e.g. Windows 11]
- Node.js: [e.g. 18.17.0]
- npm: [e.g. 9.6.7]
```

### **2. Sugerir Melhorias**

Para sugerir uma nova funcionalidade:
- ✅ Verifique se não existe uma issue similar
- ✅ Explique o problema que resolve
- ✅ Descreva a solução proposta
- ✅ Considere implementações alternativas

### **3. Contribuir com Código**

#### **Setup do Ambiente**

```bash
# 1. Fork o repositório no GitHub

# 2. Clone sua fork
git clone https://github.com/SEU-USUARIO/golden-raspberry-awards-api.git
cd golden-raspberry-awards-api

# 3. Adicione o repositório original como upstream
git remote add upstream https://github.com/USUARIO-ORIGINAL/golden-raspberry-awards-api.git

# 4. Instale dependências
npm install

# 5. Execute os testes para garantir que tudo funciona
npm test
```

#### **Workflow de Desenvolvimento**

```bash
# 1. Crie uma branch para sua feature
git checkout -b feature/nome-da-feature

# 2. Faça suas alterações seguindo os padrões do projeto

# 3. Execute os testes
npm test

# 4. Execute os linters (quando disponível)
npm run lint

# 5. Commit suas mudanças
git commit -m "feat: adiciona nova funcionalidade"

# 6. Push para sua fork
git push origin feature/nome-da-feature

# 7. Abra um Pull Request no GitHub
```

## 📝 **Padrões de Código**

### **Estrutura de Arquivos**

Siga a estrutura Clean Architecture existente:

```
src/
├── core/                    # Domínio (Entities, Services)
├── use-cases/              # Casos de uso
└── infrastructure/         # Frameworks & Drivers
    ├── http/              # Controllers, Routes
    ├── db/                # Repositórios
    ├── cache/             # Sistema de cache
    └── utils/             # Utilitários
```

### **Convenções de Nomenclatura**

- **Classes**: PascalCase (`MovieRepository`)
- **Métodos/Funções**: camelCase (`calculateIntervals`)
- **Constantes**: UPPER_SNAKE_CASE (`MAX_CACHE_SIZE`)
- **Arquivos**: camelCase (`movieRepository.js`)

### **Padrões de Commit**

Use [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: adiciona nova funcionalidade
fix: corrige bug específico
docs: atualiza documentação
style: formatação de código (sem mudança lógica)
refactor: refatoração sem mudança de funcionalidade
test: adiciona ou corrige testes
chore: tarefas de manutenção
perf: melhoria de performance
```

**Exemplos:**
```bash
git commit -m "feat: adiciona cache Redis para produção"
git commit -m "fix: corrige parsing de produtores com caracteres especiais"
git commit -m "docs: atualiza README com novos endpoints"
git commit -m "test: adiciona testes para rate limiting"
```

## 🧪 **Testes**

### **Executando Testes**

```bash
# Todos os testes
npm test

# Apenas unitários
npm run test:unit

# Apenas integração
npm run test:integration

# Com cobertura
npm run test:coverage

# Em modo watch
npm run test:watch
```

### **Escrevendo Testes**

#### **Testes Unitários**
- Teste cada classe/função isoladamente
- Use mocks para dependências externas
- Foque na lógica de negócio

```javascript
describe('ProducerParser', () => {
  it('should parse producers correctly', () => {
    const result = ProducerParser.parseProducers('Producer A, Producer B');
    expect(result).toEqual(['Producer A', 'Producer B']);
  });
});
```

#### **Testes de Integração**
- Teste fluxos completos end-to-end
- Use dados reais quando possível
- Valide responses HTTP

```javascript
describe('GET /api/producers/intervals', () => {
  it('should return intervals correctly', async () => {
    const response = await request(app).get('/api/producers/intervals');
    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('min');
    expect(response.body).toHaveProperty('max');
  });
});
```

## 🏗️ **Arquitetura**

### **Princípios SOLID**

Mantenha os princípios SOLID:

- **SRP**: Uma classe, uma responsabilidade
- **OCP**: Aberto para extensão, fechado para modificação
- **LSP**: Implementações devem ser substituíveis
- **ISP**: Interfaces específicas e focadas
- **DIP**: Dependa de abstrações, não implementações

### **Clean Architecture**

Respeite as camadas:

1. **Core**: Regras de negócio puras
2. **Use Cases**: Lógica de aplicação
3. **Infrastructure**: Frameworks e drivers

### **Dependency Injection**

Use injeção de dependência:

```javascript
class CalculateIntervals {
  constructor(movieRepository) {
    this.movieRepository = movieRepository; // ← Injetado
  }
}
```

## 📚 **Documentação**

### **Comentários de Código**

- Use JSDoc para métodos públicos
- Explique o "porquê", não o "como"
- Mantenha comentários atualizados

```javascript
/**
 * Calcula intervalos entre prêmios consecutivos
 * @param {Object} producerAwards - Mapa de produtores e anos
 * @returns {Object} Intervalos mínimos e máximos
 */
static calculateIntervals(producerAwards) {
  // Implementação...
}
```

### **README e Documentação**

- Mantenha README.md atualizado
- Documente novas funcionalidades
- Inclua exemplos de uso

## 🔍 **Code Review**

### **Checklist para Pull Requests**

- [ ] Código segue os padrões do projeto
- [ ] Testes passam (`npm test`)
- [ ] Cobertura de testes mantida/melhorada
- [ ] Documentação atualizada
- [ ] Commit messages seguem convenção
- [ ] Não quebra funcionalidades existentes
- [ ] Performance não foi degradada

### **O que Procuramos**

✅ **Bom:**
- Código limpo e legível
- Testes abrangentes
- Documentação clara
- Seguimento dos padrões

❌ **Evitar:**
- Código duplicado
- Lógica complexa sem testes
- Mudanças que quebram API
- Commits sem descrição clara

## 🚀 **Deploy e Release**

### **Versionamento**

Seguimos [Semantic Versioning](https://semver.org/):

- **MAJOR**: Mudanças que quebram compatibilidade
- **MINOR**: Novas funcionalidades compatíveis
- **PATCH**: Correções de bugs

### **Process de Release**

1. Atualizar `CHANGELOG.md`
2. Atualizar versão no `package.json`
3. Criar tag no Git
4. Publicar release no GitHub

## 💬 **Comunicação**

### **Onde Buscar Ajuda**

- 🐛 **Issues**: Para bugs e sugestões
- 💬 **Discussions**: Para perguntas gerais
- 📧 **Email**: Para questões privadas

### **Respondemos**

- Issues: Dentro de 48 horas
- Pull Requests: Dentro de 72 horas
- Discussions: Conforme disponibilidade

## 🙏 **Reconhecimento**

Todos os contribuidores serão reconhecidos:

- Nome no `CONTRIBUTORS.md`
- Menção nos release notes
- Badge de contribuidor

---

**Obrigado por contribuir! 🚀**

Sua contribuição ajuda a tornar este projeto melhor para toda a comunidade.