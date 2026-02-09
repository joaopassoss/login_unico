/**
 * Keycloak Helper - Script para sistemas externos lerem o token automaticamente
 * 
 * Como usar:
 * 1. Inclua este script no seu sistema externo:
 *    <script src="http://localhost:3000/keycloak-helper.js"></script>
 * 
 * 2. Use a função getKeycloakToken() para obter o token:
 *    const token = getKeycloakToken();
 *    if (token) {
 *      // Usar token para autenticação
 *      fetch('https://api.example.com/data', {
 *        headers: {
 *          'Authorization': 'Bearer ' + token
 *        }
 *      });
 *    }
 * 
 * 3. Ou use o objeto window.KeycloakHelper que é criado automaticamente
 */

(function() {
  'use strict';

  // Detectar o realm do sessionStorage
  function detectRealm() {
    // Tentar encontrar qualquer chave que comece com 'keycloak_realm_'
    for (let i = 0; i < sessionStorage.length; i++) {
      const key = sessionStorage.key(i);
      if (key && key.startsWith('keycloak_realm_')) {
        return key.replace('keycloak_realm_', '');
      }
    }
    return null;
  }

  // Obter token do sessionStorage
  function getKeycloakToken() {
    const realm = detectRealm();
    if (!realm) {
      console.warn('KeycloakHelper: Realm não detectado no sessionStorage');
      return null;
    }

    const tokenKey = `keycloak_token_${realm}`;
    const token = sessionStorage.getItem(tokenKey);
    
    if (!token) {
      console.warn('KeycloakHelper: Token não encontrado no sessionStorage');
      return null;
    }

    // Verificar se o token está expirado
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const exp = payload.exp;
      const now = Math.floor(Date.now() / 1000);
      
      if (exp && exp < now) {
        console.warn('KeycloakHelper: Token expirado');
        sessionStorage.removeItem(tokenKey);
        return null;
      }
    } catch (e) {
      console.error('KeycloakHelper: Erro ao verificar expiração do token', e);
    }

    return token;
  }

  // Obter informações do Keycloak (URL, realm)
  function getKeycloakInfo() {
    const realm = detectRealm();
    if (!realm) return null;

    return {
      realm: realm,
      url: sessionStorage.getItem(`keycloak_url_${realm}`) || null,
      token: getKeycloakToken()
    };
  }

  // Verificar se está autenticado
  function isAuthenticated() {
    return getKeycloakToken() !== null;
  }

  // Obter informações do usuário do token
  function getUserInfo() {
    const token = getKeycloakToken();
    if (!token) return null;

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return {
        username: payload.preferred_username || payload.username,
        email: payload.email,
        name: payload.name,
        givenName: payload.given_name,
        familyName: payload.family_name,
        roles: payload.realm_access?.roles || [],
        clientRoles: payload.resource_access || {}
      };
    } catch (e) {
      console.error('KeycloakHelper: Erro ao decodificar token', e);
      return null;
    }
  }

  // Criar objeto global KeycloakHelper
  window.KeycloakHelper = {
    getToken: getKeycloakToken,
    getInfo: getKeycloakInfo,
    isAuthenticated: isAuthenticated,
    getUserInfo: getUserInfo,
    
    // Função para fazer requisições autenticadas automaticamente
    fetch: function(url, options) {
      const token = getKeycloakToken();
      if (!token) {
        return Promise.reject(new Error('Token não disponível'));
      }

      const headers = new Headers(options?.headers || {});
      headers.set('Authorization', `Bearer ${token}`);
      
      if (!headers.has('Content-Type') && options?.body) {
        headers.set('Content-Type', 'application/json');
      }

      return fetch(url, {
        ...options,
        headers: headers
      });
    }
  };

  // Função global para compatibilidade
  window.getKeycloakToken = getKeycloakToken;

  // Log de inicialização
  if (isAuthenticated()) {
    console.log('KeycloakHelper: Token detectado e disponível');
  } else {
    console.log('KeycloakHelper: Nenhum token detectado. Certifique-se de estar autenticado no portal SSO.');
  }
})();
