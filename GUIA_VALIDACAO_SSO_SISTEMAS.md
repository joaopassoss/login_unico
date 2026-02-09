# Guia de Validação SSO para Sistemas Destino

Este documento explica como os sistemas destino devem validar o cookie de sessão do Keycloak para implementar Single Sign-On (SSO) automático.

## Visão Geral

Quando um usuário clica em um card no Dashboard, o sistema destino é aberto em uma nova aba. Para que o login seja automático (SSO), o sistema destino deve:

1. **Ler o token do sessionStorage** (método recomendado)
2. **Validar o token com o Keycloak**
3. **Criar uma sessão local** se o token for válido
4. **Redirecionar para o Keycloak** se o token não existir ou for inválido

## Método 1: Validação via Token no sessionStorage (Recomendado)

### Passo 1: Ler o Token do sessionStorage

O token está armazenado no `sessionStorage` com a chave:
```
keycloak_token_{realm}
```

Exemplo para o realm `tceac`:
```javascript
const realm = 'tceac';
const tokenKey = `keycloak_token_${realm}`;
const token = sessionStorage.getItem(tokenKey);
```

### Passo 2: Validar o Token com o Keycloak

```javascript
async function validarTokenKeycloak(token, keycloakUrl, realm) {
  try {
    // Endpoint de validação do Keycloak
    const response = await fetch(
      `${keycloakUrl}/realms/${realm}/protocol/openid-connect/userinfo`,
      {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    );

    if (response.ok) {
      const userInfo = await response.json();
      return { valido: true, userInfo };
    } else {
      return { valido: false, erro: 'Token inválido' };
    }
  } catch (error) {
    return { valido: false, erro: error.message };
  }
}
```

### Passo 3: Implementação Completa

```javascript
// Configurações do Keycloak
const KEYCLOAK_URL = 'https://keycloak.tce.ac.gov.br';
const REALM = 'tceac';
const CLIENT_ID = 'seu-client-id'; // ID do client deste sistema no Keycloak

// Função principal de validação SSO
async function validarSSO() {
  // 1. Ler token do sessionStorage
  const tokenKey = `keycloak_token_${REALM}`;
  const token = sessionStorage.getItem(tokenKey);

  if (!token) {
    // Se não houver token, redirecionar para login do Keycloak
    redirecionarParaKeycloak();
    return;
  }

  // 2. Validar token
  const validacao = await validarTokenKeycloak(token, KEYCLOAK_URL, REALM);

  if (validacao.valido) {
    // 3. Criar sessão local
    criarSessaoLocal(validacao.userInfo);
    
    // 4. Continuar com o fluxo normal da aplicação
    console.log('Usuário autenticado via SSO:', validacao.userInfo);
  } else {
    // Token inválido, redirecionar para login
    redirecionarParaKeycloak();
  }
}

// Função para redirecionar para o Keycloak
function redirecionarParaKeycloak() {
  const redirectUri = encodeURIComponent(window.location.href);
  const authUrl = `${KEYCLOAK_URL}/realms/${REALM}/protocol/openid-connect/auth?` +
    `client_id=${CLIENT_ID}&` +
    `redirect_uri=${redirectUri}&` +
    `response_type=code&` +
    `scope=openid&` +
    `prompt=none`; // Tentar SSO silencioso primeiro

  window.location.href = authUrl;
}

// Função para criar sessão local
function criarSessaoLocal(userInfo) {
  // Armazenar informações do usuário na sessão local
  sessionStorage.setItem('usuario_autenticado', JSON.stringify(userInfo));
  sessionStorage.setItem('sessao_valida', 'true');
}

// Executar validação ao carregar a página
document.addEventListener('DOMContentLoaded', validarSSO);
```

## Método 2: Validação via Cookie de Sessão (Alternativo)

Se os sistemas estiverem no mesmo domínio ou com cookies compartilhados configurados, é possível usar o cookie de sessão do Keycloak diretamente.

### Configuração no Keycloak

1. No Realm `tceac`, configure o **Cookie Default Domain** para `.tce.ac.gov.br`
2. Isso permite que cookies sejam compartilhados entre subdomínios

### Validação no Sistema Destino

```javascript
// Verificar se existe cookie de sessão do Keycloak
function verificarCookieKeycloak() {
  // O Keycloak cria cookies com nomes como:
  // - KEYCLOAK_SESSION
  // - KEYCLOAK_IDENTITY
  // - KEYCLOAK_SESSION_LEGACY
  
  const cookies = document.cookie.split(';');
  const keycloakCookie = cookies.find(cookie => 
    cookie.trim().startsWith('KEYCLOAK_SESSION')
  );

  return keycloakCookie !== undefined;
}

// Se o cookie existir, validar com o Keycloak
if (verificarCookieKeycloak()) {
  // Fazer requisição para validar sessão
  // O Keycloak validará automaticamente o cookie
}
```

## Método 3: Usando o Helper Script (Mais Simples)

O portal fornece um helper script que pode ser incluído nos sistemas destino.

### Incluir o Helper Script

```html
<script src="https://portal.tce.ac.gov.br/keycloak-helper.js"></script>
```

### Usar o Helper

```javascript
// Verificar se o helper está disponível
if (window.KeycloakHelper) {
  const token = window.KeycloakHelper.getToken();
  
  if (token) {
    // Validar token e criar sessão
    validarTokenKeycloak(token, KEYCLOAK_URL, REALM)
      .then(validacao => {
        if (validacao.valido) {
          criarSessaoLocal(validacao.userInfo);
        } else {
          redirecionarParaKeycloak();
        }
      });
  } else {
    redirecionarParaKeycloak();
  }
}
```

## Tratamento de Erros

### Token Expirado

Se o token estiver expirado, o sistema deve:
1. Tentar renovar o token usando o refresh token
2. Se a renovação falhar, redirecionar para o Keycloak

```javascript
async function renovarToken(refreshToken) {
  const response = await fetch(
    `${KEYCLOAK_URL}/realms/${REALM}/protocol/openid-connect/token`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        grant_type: 'refresh_token',
        client_id: CLIENT_ID,
        refresh_token: refreshToken,
      }),
    }
  );

  if (response.ok) {
    const data = await response.json();
    // Atualizar token no sessionStorage
    sessionStorage.setItem(`keycloak_token_${REALM}`, data.access_token);
    return data.access_token;
  } else {
    throw new Error('Falha ao renovar token');
  }
}
```

### Inatividade (1800s)

O Realm está configurado com **SSO Session Idle** de 1800 segundos (30 minutos). Se o usuário estiver inativo por mais de 30 minutos:

1. O refresh token expirará
2. A validação do token falhará
3. O sistema deve redirecionar para o Keycloak para novo login

## Exemplo Completo: React

```typescript
import { useEffect, useState } from 'react';

const KEYCLOAK_URL = 'https://keycloak.tce.ac.gov.br';
const REALM = 'tceac';
const CLIENT_ID = 'seu-client-id';

export function useKeycloakSSO() {
  const [usuario, setUsuario] = useState<any>(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    async function validarSSO() {
      try {
        // 1. Ler token
        const tokenKey = `keycloak_token_${REALM}`;
        const token = sessionStorage.getItem(tokenKey);

        if (!token) {
          redirecionarParaKeycloak();
          return;
        }

        // 2. Validar token
        const response = await fetch(
          `${KEYCLOAK_URL}/realms/${REALM}/protocol/openid-connect/userinfo`,
          {
            headers: { 'Authorization': `Bearer ${token}` }
          }
        );

        if (response.ok) {
          const userInfo = await response.json();
          setUsuario(userInfo);
        } else {
          redirecionarParaKeycloak();
        }
      } catch (error) {
        console.error('Erro na validação SSO:', error);
        redirecionarParaKeycloak();
      } finally {
        setCarregando(false);
      }
    }

    validarSSO();
  }, []);

  return { usuario, carregando };
}

function redirecionarParaKeycloak() {
  const redirectUri = encodeURIComponent(window.location.href);
  window.location.href = `${KEYCLOAK_URL}/realms/${REALM}/protocol/openid-connect/auth?` +
    `client_id=${CLIENT_ID}&redirect_uri=${redirectUri}&response_type=code&scope=openid`;
}
```

## Exemplo Completo: Backend (Node.js/Express)

```javascript
const express = require('express');
const axios = require('axios');

const KEYCLOAK_URL = 'https://keycloak.tce.ac.gov.br';
const REALM = 'tceac';
const CLIENT_ID = 'seu-client-id';
const CLIENT_SECRET = 'seu-client-secret'; // Configurado no Keycloak

// Middleware de validação SSO
async function validarSSO(req, res, next) {
  // 1. Obter token do header Authorization ou do sessionStorage (via frontend)
  const token = req.headers.authorization?.replace('Bearer ', '') ||
                req.body.token ||
                req.query.token;

  if (!token) {
    return res.status(401).json({ erro: 'Token não fornecido' });
  }

  try {
    // 2. Validar token com o Keycloak
    const response = await axios.get(
      `${KEYCLOAK_URL}/realms/${REALM}/protocol/openid-connect/userinfo`,
      {
        headers: { 'Authorization': `Bearer ${token}` }
      }
    );

    // 3. Token válido - adicionar informações do usuário à requisição
    req.usuario = response.data;
    next();
  } catch (error) {
    // 4. Token inválido
    return res.status(401).json({ erro: 'Token inválido ou expirado' });
  }
}

// Usar o middleware
app.get('/api/protegida', validarSSO, (req, res) => {
  res.json({ 
    mensagem: 'Acesso autorizado',
    usuario: req.usuario 
  });
});
```

## Considerações de Segurança

1. **HTTPS obrigatório**: Todos os sistemas devem usar HTTPS em produção
2. **Validação sempre no backend**: Nunca confie apenas na validação no frontend
3. **CORS configurado**: Configure CORS no Keycloak para permitir requisições dos sistemas
4. **Token expiration**: Sempre verifique a expiração do token
5. **Refresh token**: Implemente renovação automática de tokens

## Suporte

Para dúvidas ou problemas na integração, entre em contato com a equipe de TI do TCE-AC.
