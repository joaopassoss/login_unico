# Guia de Integração para Sistemas Externos

Este guia explica como integrar sistemas externos com o portal SSO **sem precisar fazer mudanças complexas** no sistema externo.

## 🎯 Abordagem: Zero Configuração (Recomendado)

A forma mais simples é usar o **helper JavaScript** que lê o token automaticamente do `sessionStorage`.

### Passo 1: Incluir o Helper Script

No seu sistema externo, adicione uma linha no `<head>` ou antes do `</body>`:

```html
<script src="http://localhost:3000/keycloak-helper.js"></script>
```

**Em produção**, use a URL do seu portal SSO:
```html
<script src="https://portal-sso.example.com/keycloak-helper.js"></script>
```

### Passo 2: Usar o Token

O helper cria automaticamente a função `getKeycloakToken()` e o objeto `window.KeycloakHelper`.

#### Opção A: Função Simples
```javascript
// Obter token
const token = getKeycloakToken();

if (token) {
  // Fazer requisição autenticada
  fetch('https://api.example.com/data', {
    headers: {
      'Authorization': 'Bearer ' + token
    }
  })
  .then(response => response.json())
  .then(data => console.log(data));
}
```

#### Opção B: Helper Completo
```javascript
// Verificar se está autenticado
if (window.KeycloakHelper.isAuthenticated()) {
  // Obter informações do usuário
  const userInfo = window.KeycloakHelper.getUserInfo();
  console.log('Usuário:', userInfo.name);
  console.log('Email:', userInfo.email);
  console.log('Roles:', userInfo.roles);
  
  // Fazer requisição autenticada automaticamente
  window.KeycloakHelper.fetch('https://api.example.com/data')
    .then(response => response.json())
    .then(data => console.log(data));
}
```

#### Opção C: Leitura Direta do sessionStorage

Se preferir não usar o helper, você pode ler diretamente:

```javascript
// Detectar o realm (geralmente você já sabe qual é)
const realm = 'seu-realm';
const token = sessionStorage.getItem(`keycloak_token_${realm}`);

if (token) {
  // Usar token
  fetch('https://api.example.com/data', {
    headers: {
      'Authorization': 'Bearer ' + token
    }
  });
}
```

## 🔧 Configuração no Keycloak

### 1. Criar Client para o Sistema

1. Acesse o Keycloak Admin Console
2. Vá em **Clients** → **Create client**
3. Configure:
   - **Client ID**: `seu-sistema` (exemplo)
   - **Client authentication**: **Off** (público)
   - **Standard flow**: **On**
   - **Direct access grants**: **On** (se necessário)
   - **Valid redirect URIs**: `https://seu-sistema.example.com/*`
   - **Web origins**: `*` ou `https://seu-sistema.example.com`

### 2. Configurar Roles (Opcional)

1. No client criado, vá em **Roles**
2. Crie roles como: `user`, `admin`, `viewer`
3. Atribua roles aos usuários em **Users** → **Role mapping**

### 3. Configurar Mapper para Client Roles (Importante)

Para que as roles apareçam no token:

1. No client, vá em **Client scopes** → **Mappers**
2. Clique em **Add mapper** → **By configuration**
3. Selecione **User Client Role**
4. Configure:
   - **Name**: `client-roles-mapper`
   - **Client ID**: `seu-sistema`
   - **Token Claim Name**: `resource_access.sistema-controle.roles`
   - **Add to access token**: **On**

## 📋 Configuração no Portal SSO

No arquivo `Dashboard.tsx`, configure o sistema:

```typescript
{
  id: '1',
  nome: 'Seu Sistema',
  descricao: 'Descrição do sistema',
  url: 'https://seu-sistema.example.com',
  clientId: 'seu-sistema', // Client ID no Keycloak
  requiredRole: 'user', // Opcional: role específica
  cor: '#235b3c'
}
```

## 🔐 Validação do Token no Backend (Opcional)

Se o seu sistema tem backend, você pode validar o token JWT:

### Node.js/Express

```javascript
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
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Token não fornecido' });
  }

  jwt.verify(token, getKey, {
    audience: 'seu-sistema', // Client ID
    issuer: 'http://keycloak:8080/realms/seu-realm'
  }, (err, decoded) => {
    if (err) {
      return res.status(403).json({ error: 'Token inválido' });
    }
    
    req.user = decoded;
    next();
  });
}

// Usar no endpoint
app.get('/api/data', authenticateToken, (req, res) => {
  res.json({ 
    data: 'dados protegidos',
    user: req.user.preferred_username 
  });
});
```

### Python/Flask

```python
from flask import request, jsonify
import jwt
import requests
from functools import wraps

def get_public_key():
    jwks_uri = 'http://keycloak:8080/realms/seu-realm/protocol/openid-connect/certs'
    response = requests.get(jwks_uri)
    jwks = response.json()
    # Processar JWKS para obter a chave pública
    # (implementação simplificada)
    return jwks

def authenticate_token(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = request.headers.get('Authorization')
        if not token:
            return jsonify({'error': 'Token não fornecido'}), 401
        
        try:
            token = token.split(' ')[1]  # Remover 'Bearer '
            # Validar token (implementação simplificada)
            decoded = jwt.decode(token, verify=False)  # Implementar validação completa
            request.user = decoded
        except Exception as e:
            return jsonify({'error': 'Token inválido'}), 403
        
        return f(*args, **kwargs)
    return decorated

@app.route('/api/data')
@authenticate_token
def get_data():
    return jsonify({
        'data': 'dados protegidos',
        'user': request.user.get('preferred_username')
    })
```

## 🚀 Exemplo Completo

### HTML do Sistema Externo

```html
<!DOCTYPE html>
<html>
<head>
  <title>Meu Sistema</title>
  <!-- Incluir helper -->
  <script src="http://localhost:3000/keycloak-helper.js"></script>
</head>
<body>
  <h1>Meu Sistema</h1>
  <div id="user-info"></div>
  <div id="data"></div>

  <script>
    // Verificar autenticação
    if (window.KeycloakHelper && window.KeycloakHelper.isAuthenticated()) {
      // Obter informações do usuário
      const userInfo = window.KeycloakHelper.getUserInfo();
      
      // Exibir informações
      document.getElementById('user-info').innerHTML = `
        <p>Bem-vindo, ${userInfo.name}!</p>
        <p>Email: ${userInfo.email}</p>
      `;
      
      // Fazer requisição autenticada
      window.KeycloakHelper.fetch('https://api.example.com/data')
        .then(response => response.json())
        .then(data => {
          document.getElementById('data').innerHTML = 
            '<pre>' + JSON.stringify(data, null, 2) + '</pre>';
        })
        .catch(error => {
          console.error('Erro:', error);
          document.getElementById('data').innerHTML = 
            '<p>Erro ao carregar dados. Verifique se está autenticado.</p>';
        });
    } else {
      document.getElementById('user-info').innerHTML = 
        '<p>Você precisa estar autenticado. <a href="http://localhost:3000">Fazer login</a></p>';
    }
  </script>
</body>
</html>
```

## ✅ Vantagens desta Abordagem

1. ✅ **Zero configuração no sistema externo** - apenas incluir um script
2. ✅ **Token automático** - lido do sessionStorage
3. ✅ **SSO transparente** - usuário faz login uma vez
4. ✅ **Seguro** - token em sessionStorage (limpo ao fechar navegador)
5. ✅ **Fácil de usar** - helper JavaScript simplifica tudo
6. ✅ **Configuração centralizada** - tudo no Keycloak e no portal SSO

## 🔒 Segurança

- ✅ Token armazenado em `sessionStorage` (não persiste após fechar navegador)
- ✅ Token JWT assinado pelo Keycloak (não pode ser falsificado)
- ✅ Validação de expiração automática
- ✅ HTTPS obrigatório em produção
- ✅ CORS configurado no Keycloak

## 📝 Notas Importantes

1. O helper script deve ser servido do mesmo domínio do portal SSO ou com CORS configurado
2. O token é compartilhado via `sessionStorage`, então funciona apenas na mesma sessão do navegador
3. Para sistemas em domínios diferentes, considere usar postMessage ou cookies compartilhados
4. Sempre valide o token no backend antes de processar requisições sensíveis
