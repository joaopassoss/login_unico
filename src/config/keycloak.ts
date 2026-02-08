import Keycloak from 'keycloak-js';

// Configuração do Keycloak
const keycloakConfig = {
  url: import.meta.env.VITE_KEYCLOAK_URL || 'http://localhost:8080',
  realm: import.meta.env.VITE_KEYCLOAK_REALM || 'your-realm',
  clientId: import.meta.env.VITE_KEYCLOAK_CLIENT_ID || 'login-auth',
};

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

    // Endpoint do Keycloak para obter token usando Direct Access Grants
    const tokenEndpoint = `${url}/realms/${realm}/protocol/openid-connect/token`;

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
  return keycloak.token;
};

// Obter informações do usuário
export const getUserInfo = () => {
  return keycloak.tokenParsed;
};

// Atualizar token
export const updateToken = (): Promise<boolean> => {
  return new Promise((resolve, reject) => {
    keycloak
      .updateToken(30)
      .then((refreshed) => {
        if (refreshed) {
          console.log('Token atualizado');
        }
        resolve(refreshed);
      })
      .catch((error) => {
        console.error('Erro ao atualizar token:', error);
        reject(error);
      });
  });
};

// Configurar refresh automático do token
keycloak.onTokenExpired = () => {
  updateToken();
};

export default keycloak;
