# Arquitetura de SSO com Keycloak

## Visão Geral

Esta aplicação implementa um **Single Sign-On (SSO)** baseado em **clients do Keycloak**, onde:

1. ✅ **Login único** para todos os sistemas
2. ✅ **Controle de acesso baseado em clients** do Keycloak
3. ✅ **Filtro automático** de sistemas baseado nas permissões do usuário
4. ✅ **Passagem segura do token** para autenticação em cada sistema
5. ✅ **Interceptor HTTP** para adicionar token automaticamente

## Como Funciona

### 1. Autenticação

O usuário faz login uma vez e recebe um **JWT token** do Keycloak que contém:
- **Realm roles**: Roles globais do usuário
- **Client roles**: Roles específicas de cada client que o usuário tem acesso
- **Resource access**: Lista de clients e suas roles

### 2. Controle de Acesso por Client

Cada sistema no dashboard pode ser associado a um **client do Keycloak**:

```typescript
{
  id: '1',
  nome: 'Sistema de Controle',
  clientId: 'sistema-controle', // Client no Keycloak
  requiredRole: 'user', // Role específica (opcional)
  url: 'https://sistema-controle.example.com'
}
```

O sistema só aparece no dashboard se:
- O usuário tiver acesso ao `clientId` especificado
- E (se `requiredRole` estiver definido) o usuário tiver essa role no client

### 3. Passagem do Token

Quando o usuário clica em um sistema, o token JWT é passado de uma das seguintes formas:

**Opção 1: Query Parameter** (implementado atualmente)
```
https://sistema.example.com?token=eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Opção 2: PostMessage** (mais seguro, recomendado para produção)
```javascript
// O sistema externo escuta mensagens
window.addEventListener('message', (event) => {
  if (event.data.type === 'KEYCLOAK_TOKEN') {
    const token = event.data.token;
    // Usar token para autenticação
  }
});
```

**Opção 3: Header Authorization** (para APIs)
```javascript
// Usar o interceptor HTTP
import { apiGet } from '../utils/api';
const response = await apiGet('https://api.example.com/data');
// Token é adicionado automaticamente no header Authorization: Bearer <token>
```

## Configuração no Keycloak

### 1. Criar Clients para Cada Sistema

Para cada sistema que você quer proteger:

1. **Criar Client** no Keycloak:
   - Client ID: `sistema-controle` (exemplo)
   - Client authentication: **Off** (público)
   - Standard flow: **On**
   - Direct access grants: **On** (se necessário)

2. **Configurar Roles** no Client:
   - Criar roles como: `user`, `admin`, `viewer`, etc.
   - Atribuir roles aos usuários

3. **Configurar Mappers** (opcional):
   - Adicionar mapper para incluir client roles no token
   - Client Roles → `resource_access.{clientId}.roles`

### 2. Configurar o Client Principal (login-auth)

O client `login-auth` é usado para autenticação:

- **Client ID**: `login-auth`
- **Client authentication**: **Off**
- **Standard flow**: **On**
- **Direct access grants**: **On**
- **Web origins**: `*` ou `http://localhost:3000`
- **Valid redirect URIs**: `http://localhost:3000/*`

### 3. Atribuir Acesso aos Usuários

Para dar acesso a um sistema para um usuário:

1. Ir em **Users** → Selecionar usuário
2. Ir em **Role mapping**
3. Em **Client roles**, selecionar o client do sistema
4. Atribuir as roles desejadas (ex: `user`, `admin`)

## Uso no Código

### Verificar Acesso a um Client

```typescript
import { hasClientAccess, hasClientRole } from '../config/keycloak';

// Verificar se tem acesso ao client
if (hasClientAccess('sistema-controle')) {
  // Usuário tem acesso
}

// Verificar role específica
if (hasClientRole('sistema-controle', 'admin')) {
  // Usuário é admin
}
```

### Obter Informações do Usuário

```typescript
import { getUserProfile, getAccessibleClients } from '../config/keycloak';

const profile = getUserProfile();
console.log(profile.name); // Nome do usuário
console.log(profile.email); // Email
console.log(profile.accessibleClients); // ['sistema-controle', 'sistema-licitacoes']
console.log(profile.clientRoles); // { 'sistema-controle': ['user', 'admin'] }
```

### Fazer Requisições com Token

```typescript
import { apiGet, apiPost } from '../utils/api';

// Token é adicionado automaticamente
const response = await apiGet('https://api.example.com/data');
const data = await response.json();

// POST com dados
await apiPost('https://api.example.com/create', { name: 'Test' });
```

### Configurar Sistemas no Dashboard

```typescript
const sistemas: Sistema[] = [
  {
    id: '1',
    nome: 'Sistema de Controle',
    descricao: 'Gestão de processos',
    url: 'https://sistema-controle.example.com',
    clientId: 'sistema-controle', // Client no Keycloak
    requiredRole: 'user', // Opcional: role específica
    cor: '#235b3c'
  },
  {
    id: '2',
    nome: 'Sistema Público',
    descricao: 'Acesso público',
    url: 'https://publico.example.com',
    // Sem clientId = acesso público para todos
  }
];
```

## Segurança

### Boas Práticas:

1. ✅ **Nunca** armazene tokens em localStorage (use sessionStorage ou memória)
2. ✅ **Sempre** valide tokens no backend antes de processar requisições
3. ✅ Use **HTTPS** em produção
4. ✅ Configure **CORS** corretamente no Keycloak
5. ✅ Use **refresh tokens** para renovar tokens expirados
6. ✅ Implemente **logout** adequado (limpar tokens)

### Validação do Token no Backend

Cada sistema externo deve validar o token JWT:

```javascript
// Exemplo Node.js com express
const jwt = require('jsonwebtoken');
const jwksClient = require('jwks-rsa');

const client = jwksClient({
  jwksUri: 'http://keycloak:8080/realms/seu-realm/protocol/openid-connect/certs'
});

function getKey(header, callback) {
  client.getSigningKey(header.kid, (err, key) => {
    const signingKey = key.publicKey || key.rsaPublicKey;
    callback(null, signingKey);
  });
}

// Middleware de autenticação
function authenticateToken(req, res, next) {
  const token = req.query.token || req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'Token não fornecido' });
  }

  jwt.verify(token, getKey, {
    audience: 'sistema-controle', // Client ID do sistema
    issuer: 'http://keycloak:8080/realms/seu-realm'
  }, (err, decoded) => {
    if (err) {
      return res.status(403).json({ error: 'Token inválido' });
    }
    
    req.user = decoded;
    next();
  });
}
```

## Próximos Passos

1. **Configurar sistemas reais** com seus clientIds no Keycloak
2. **Implementar validação de token** nos sistemas externos
3. **Considerar usar postMessage** em vez de query parameter para passar tokens
4. **Adicionar refresh automático** de tokens
5. **Implementar cache** de permissões para melhor performance
