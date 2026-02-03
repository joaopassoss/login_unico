import Keycloak from 'keycloak-js';

// Configuração do Keycloak
const keycloakConfig = {
  url: import.meta.env.VITE_KEYCLOAK_URL || 'http://localhost:8080',
  realm: import.meta.env.VITE_KEYCLOAK_REALM || 'your-realm',
  clientId: import.meta.env.VITE_KEYCLOAK_CLIENT_ID || 'your-client-id',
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
  keycloak.logout({
    redirectUri: window.location.origin,
  });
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

// Função alternativa: Login direto via API backend (se disponível)
// Esta função pode ser usada se você tiver um backend que faça a autenticação
export const loginWithCredentialsAPI = async (
  username: string,
  password: string,
  apiUrl?: string
): Promise<boolean> => {
  try {
    const response = await fetch(apiUrl || '/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ username, password }),
    });

    if (!response.ok) {
      throw new Error('Credenciais inválidas');
    }

    const data = await response.json();
    // Se o backend retornar um token, você pode configurá-lo aqui
    // Por enquanto, redirecionamos para o Keycloak após autenticação no backend
    return true;
  } catch (error) {
    console.error('Erro no login via API:', error);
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
