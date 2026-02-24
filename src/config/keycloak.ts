import Keycloak from 'keycloak-js';

// Configuração do Keycloak
const keycloakConfig = {
  url: import.meta.env.VITE_KEYCLOAK_URL || 'http://localhost:8080',
  realm: import.meta.env.VITE_KEYCLOAK_REALM || 'your-realm',
  clientId: import.meta.env.VITE_KEYCLOAK_CLIENT_ID || 'login-auth',
};

// Chave padronizada para armazenar token no sessionStorage
// Os sistemas externos podem ler esta chave para obter o token
export const KEYCLOAK_TOKEN_STORAGE_KEY = `keycloak_token_${keycloakConfig.realm}`;
export const KEYCLOAK_REALM_STORAGE_KEY = `keycloak_realm_${keycloakConfig.realm}`;
export const KEYCLOAK_URL_STORAGE_KEY = `keycloak_url_${keycloakConfig.realm}`;

// Inicializar Keycloak
const keycloak = new Keycloak(keycloakConfig);

// Opções de inicialização
export const initOptions = {
  onLoad: 'check-sso' as const, // Verifica SSO sem redirecionar se não autenticado
  silentCheckSsoRedirectUri: window.location.origin + '/silent-check-sso.html',
  pkceMethod: 'S256' as const,
  checkLoginIframe: false,
};

// Inicializar Keycloak
export const initKeycloak = (): Promise<boolean> => {
  return new Promise((resolve, reject) => {
    keycloak
      .init(initOptions)
      .then((authenticated) => {
        console.log('Keycloak inicializado:', authenticated);
        resolve(authenticated);
      })
      .catch((error) => {
        console.error('Erro ao inicializar Keycloak:', error);
        reject(error);
      });
  });
};

// Função para fazer login
export const login = () => {
  keycloak.login({
    redirectUri: window.location.origin,
  });
};

// Função para redirecionar para SSO do Keycloak (para sistemas externos)
// Esta função permite que sistemas externos usem o SSO do Keycloak sem precisar
// implementar autenticação própria
export const redirectToKeycloakSSO = (
  clientId: string,
  redirectUri: string,
  options?: {
    kcAction?: 'LOGIN' | 'AUTH';
    prompt?: 'none' | 'login' | 'consent';
  }
) => {
  const url = keycloakConfig.url;
  const realm = keycloakConfig.realm;
  
  // Construir URL de autorização do Keycloak
  const authUrl = new URL(`${url}/realms/${realm}/protocol/openid-connect/auth`);
  authUrl.searchParams.set('client_id', clientId);
  authUrl.searchParams.set('redirect_uri', redirectUri);
  authUrl.searchParams.set('response_type', 'code');
  authUrl.searchParams.set('scope', 'openid');
  
  if (options?.kcAction) {
    authUrl.searchParams.set('kc_action', options.kcAction);
  }
  
  if (options?.prompt) {
    authUrl.searchParams.set('prompt', options.prompt);
  } else {
    // Se não especificado, usar 'none' para SSO silencioso
    authUrl.searchParams.set('prompt', 'none');
  }

  window.location.href = authUrl.toString();
};

// Função para fazer logout
export const logout = () => {
  try {
    // Verificar se o keycloak existe e foi inicializado
    if (!keycloak) {
      console.warn('Keycloak não está disponível, redirecionando para login');
      window.location.href = window.location.origin + '/login';
      return;
    }

    // Verificar se o keycloak tem o método logout disponível
    if (typeof keycloak.logout === 'function') {
      try {
        keycloak.logout({
          redirectUri: window.location.origin + '/login',
        });
        return;
      } catch (error) {
        console.warn('Erro ao usar keycloak.logout(), tentando logout manual:', error);
      }
    }

    // Se não tiver o método logout disponível (caso de Direct Access Grants),
    // fazer logout via API do Keycloak
    const url = keycloakConfig.url;
    const realm = keycloakConfig.realm;
    const refreshToken = (keycloak as any)?.refreshToken;

    if (refreshToken) {
      // Fazer logout via endpoint do Keycloak
      const logoutEndpoint = `${url}/realms/${realm}/protocol/openid-connect/logout`;
      const formData = new URLSearchParams();
      formData.append('client_id', keycloakConfig.clientId);
      formData.append('refresh_token', refreshToken);

      fetch(logoutEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: formData.toString(),
      }).catch((error) => {
        console.error('Erro ao fazer logout via API:', error);
      });
    }

    // Limpar tokens e estado local
    if (keycloak) {
      (keycloak as any).token = undefined;
      (keycloak as any).refreshToken = undefined;
      (keycloak as any).idToken = undefined;
      (keycloak as any).tokenParsed = undefined;
      (keycloak as any).refreshTokenParsed = undefined;
      (keycloak as any).idTokenParsed = undefined;
      (keycloak as any).authenticated = false;
    }

    // Limpar tokens do sessionStorage
    if (typeof window !== 'undefined' && window.sessionStorage) {
      sessionStorage.removeItem(KEYCLOAK_TOKEN_STORAGE_KEY);
      sessionStorage.removeItem(`${KEYCLOAK_TOKEN_STORAGE_KEY}_refresh`);
      sessionStorage.removeItem(KEYCLOAK_REALM_STORAGE_KEY);
      sessionStorage.removeItem(KEYCLOAK_URL_STORAGE_KEY);
    }

    // Redirecionar para login
    window.location.href = window.location.origin + '/login';
  } catch (error) {
    console.error('Erro ao fazer logout:', error);
    // Em caso de erro, redirecionar para login
    window.location.href = window.location.origin + '/login';
  }
};

// Função para fazer login com credenciais via redirecionamento
// Nota: Keycloak não suporta login direto com username/password no frontend por segurança
// Esta função redireciona para a página de login do Keycloak
export const loginWithCredentials = (username?: string) => {
  keycloak.login({
    redirectUri: window.location.origin + '/dashboard',
    loginHint: username, // Sugere o username na página de login do Keycloak
  });
};

// Função para fazer login direto com username e password usando Direct Access Grants
// Esta função usa o fluxo Resource Owner Password Credentials Grant do Keycloak
// IMPORTANTE: Requer que o cliente tenha "Direct access grants" habilitado no Keycloak
export const loginWithPassword = async (
  username: string,
  password: string
): Promise<boolean> => {
  try {
    const url = keycloakConfig.url;
    const realm = keycloakConfig.realm;
    const clientId = keycloakConfig.clientId;

    // Usar proxy em desenvolvimento para evitar problemas de CORS
    // Em produção, o Keycloak deve estar configurado com CORS adequado
    const isDevelopment = import.meta.env.DEV;
    const tokenEndpoint = isDevelopment && url.includes('localhost')
      ? `/keycloak/realms/${realm}/protocol/openid-connect/token`
      : `${url}/realms/${realm}/protocol/openid-connect/token`;

    // Preparar os dados do formulário
    const formData = new URLSearchParams();
    formData.append('grant_type', 'password');
    formData.append('client_id', clientId);
    formData.append('username', username);
    formData.append('password', password);

    // Fazer requisição para obter o token
    const response = await fetch(tokenEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: formData.toString(),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const errorMessage = errorData.error_description || errorData.error || 'Credenciais inválidas';
      throw new Error(errorMessage);
    }

    const data = await response.json();

    // Decodificar o token para obter informações
    const tokenParts = data.access_token.split('.');
    const tokenPayload = JSON.parse(atob(tokenParts[1]));

    // Configurar o token e estado de autenticação no objeto keycloak
    // Usando type assertion para acessar propriedades internas
    (keycloak as any).token = data.access_token;
    (keycloak as any).refreshToken = data.refresh_token || '';
    (keycloak as any).idToken = data.id_token || '';
    (keycloak as any).tokenParsed = tokenPayload;
    (keycloak as any).refreshTokenParsed = data.refresh_token 
      ? JSON.parse(atob(data.refresh_token.split('.')[1]))
      : null;
    (keycloak as any).idTokenParsed = data.id_token
      ? JSON.parse(atob(data.id_token.split('.')[1]))
      : null;
    (keycloak as any).authenticated = true;
    (keycloak as any).timeSkew = 0;

    // Configurar o tempo de expiração do token
    if (data.expires_in) {
      (keycloak as any).tokenExpiresAt = Math.floor(Date.now() / 1000) + data.expires_in;
    }

    // Disparar evento de autenticação bem-sucedida
    if ((keycloak as any).onAuthSuccess) {
      (keycloak as any).onAuthSuccess();
    }

    // Armazenar token no sessionStorage para sistemas externos acessarem
    // Isso permite que sistemas externos leiam o token sem precisar de mudanças complexas
    if (typeof window !== 'undefined' && window.sessionStorage) {
      sessionStorage.setItem(KEYCLOAK_TOKEN_STORAGE_KEY, data.access_token);
      sessionStorage.setItem(KEYCLOAK_REALM_STORAGE_KEY, realm);
      sessionStorage.setItem(KEYCLOAK_URL_STORAGE_KEY, url);
      
      // Também armazenar refresh token para renovação automática
      if (data.refresh_token) {
        sessionStorage.setItem(`${KEYCLOAK_TOKEN_STORAGE_KEY}_refresh`, data.refresh_token);
      }
    }

    console.log('Login realizado com sucesso');
    return true;
  } catch (error) {
    console.error('Erro no login:', error);
    keycloak.authenticated = false;
    throw error;
  }
};

// Verificar se está autenticado
export const isAuthenticated = (): boolean => {
  return keycloak.authenticated || false;
};

// Obter token
export const getToken = (): string | undefined => {
  const token = keycloak.token;
  
  // Se não houver token no keycloak, tentar obter do sessionStorage
  if (!token && typeof window !== 'undefined' && window.sessionStorage) {
    const storedToken = sessionStorage.getItem(KEYCLOAK_TOKEN_STORAGE_KEY);
    if (storedToken) {
      // Atualizar o token no keycloak também
      (keycloak as any).token = storedToken;
      return storedToken;
    }
  }
  
  return token;
};

// Sincronizar token com sessionStorage (chamado após atualização de token)
export const syncTokenToStorage = () => {
  const token = keycloak.token;
  if (token && typeof window !== 'undefined' && window.sessionStorage) {
    sessionStorage.setItem(KEYCLOAK_TOKEN_STORAGE_KEY, token);
  }
};

// Obter informações do usuário
export const getUserInfo = () => {
  return keycloak.tokenParsed;
};

// Obter roles do usuário (realm roles)
export const getUserRoles = (): string[] => {
  const tokenParsed = keycloak.tokenParsed;
  if (!tokenParsed) return [];
  
  // Roles do realm
  const realmAccess = (tokenParsed as any).realm_access;
  const realmRoles = realmAccess?.roles || [];
  
  return realmRoles;
};

// Obter clients e suas roles que o usuário tem acesso
export const getUserClientRoles = (): Record<string, string[]> => {
  const tokenParsed = keycloak.tokenParsed;
  if (!tokenParsed) return {};
  
  // Client roles (roles específicos de cada client)
  const resourceAccess = (tokenParsed as any).resource_access || {};
  const clientRoles: Record<string, string[]> = {};
  
  // Para cada client que o usuário tem acesso
  Object.keys(resourceAccess).forEach((clientId) => {
    const roles = resourceAccess[clientId]?.roles || [];
    if (roles.length > 0) {
      clientRoles[clientId] = roles;
    }
  });
  
  return clientRoles;
};

// Verificar se o usuário tem acesso a um client específico
export const hasClientAccess = (clientId: string): boolean => {
  const clientRoles = getUserClientRoles();
  return clientId in clientRoles && clientRoles[clientId].length > 0;
};

// Verificar se o usuário tem uma role específica em um client
export const hasClientRole = (clientId: string, role: string): boolean => {
  const clientRoles = getUserClientRoles();
  return clientRoles[clientId]?.includes(role) || false;
};

// Verificar se o usuário tem uma role no realm
export const hasRealmRole = (role: string): boolean => {
  const realmRoles = getUserRoles();
  return realmRoles.includes(role);
};

// Obter todos os clients que o usuário tem acesso
export const getAccessibleClients = (): string[] => {
  const clientRoles = getUserClientRoles();
  return Object.keys(clientRoles);
};

// Obter informações completas do usuário (nome, email, etc)
export const getUserProfile = () => {
  const tokenParsed = keycloak.tokenParsed;
  if (!tokenParsed) return null;
  
  return {
    username: (tokenParsed as any).preferred_username || (tokenParsed as any).username,
    email: (tokenParsed as any).email,
    name: (tokenParsed as any).name,
    givenName: (tokenParsed as any).given_name,
    familyName: (tokenParsed as any).family_name,
    roles: getUserRoles(),
    clientRoles: getUserClientRoles(),
    accessibleClients: getAccessibleClients(),
  };
};

// Atualizar token
// Se o refresh token falhar (ex: inatividade > 1800s configurado no Realm),
// o erro será propagado para que o interceptor faça logout automático
export const updateToken = (minValidity: number = 30): Promise<boolean> => {
  return new Promise((resolve, reject) => {
    // Verificar se o keycloak está inicializado
    if (!keycloak || !keycloak.authenticated) {
      resolve(false);
      return;
    }

    keycloak
      .updateToken(minValidity)
      .then((refreshed) => {
        if (refreshed) {
          console.log('Token atualizado');
          // Sincronizar token atualizado com sessionStorage
          syncTokenToStorage();
        }
        resolve(refreshed);
      })
      .catch((error: any) => {
        // Se for erro de rede, não rejeitar imediatamente
        // Permitir que o token atual seja usado
        if (error?.message?.includes('NetworkError') || 
            error?.message?.includes('Failed to fetch') ||
            error?.message?.includes('Network request failed')) {
          console.warn('Erro de rede ao atualizar token, usando token atual');
          resolve(false);
          return;
        }
        
        console.error('Erro ao atualizar token:', error);
        
        // Se o erro for relacionado a refresh token expirado (inatividade > 1800s),
        // o erro será propagado para que o interceptor faça logout automático
        // Não fazemos logout aqui para manter a função pura e permitir tratamento
        // personalizado nos interceptores
        reject(error);
      });
  });
};

// Configurar refresh automático do token
keycloak.onTokenExpired = () => {
  updateToken().catch((error) => {
    // Tratar erros de rede silenciosamente
    if (error?.message?.includes('NetworkError') || 
        error?.message?.includes('Failed to fetch') ||
        error?.message?.includes('Network request failed')) {
      console.warn('Erro de rede ao atualizar token expirado, tentando novamente mais tarde');
      return;
    }
    // Para outros erros, logar mas não interromper o fluxo
    console.warn('Erro ao atualizar token expirado:', error);
  });
};

export default keycloak;
