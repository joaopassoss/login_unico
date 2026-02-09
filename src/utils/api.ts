import { getToken, updateToken } from '../config/keycloak';

/**
 * Interceptor HTTP para adicionar automaticamente o token de autenticação
 * em todas as requisições para APIs protegidas
 */
export const apiRequest = async (
  url: string,
  options: RequestInit = {}
): Promise<Response> => {
  // Obter o token atual
  let token = getToken();

  // Se não houver token, tentar atualizar
  if (!token) {
    try {
      await updateToken();
      token = getToken();
    } catch (error) {
      console.error('Erro ao atualizar token:', error);
      throw new Error('Não autenticado');
    }
  }

  // Preparar headers
  const headers = new Headers(options.headers || {});

  // Adicionar token de autorização se disponível
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  // Adicionar Content-Type se não estiver definido
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }

  // Fazer a requisição
  const response = await fetch(url, {
    ...options,
    headers,
  });

  // Se receber 401 (Unauthorized), tentar atualizar o token e refazer a requisição
  if (response.status === 401) {
    try {
      await updateToken();
      const newToken = getToken();
      
      if (newToken) {
        headers.set('Authorization', `Bearer ${newToken}`);
        return fetch(url, {
          ...options,
          headers,
        });
      }
    } catch (error) {
      console.error('Erro ao atualizar token após 401:', error);
    }
  }

  return response;
};

/**
 * Função helper para fazer requisições GET
 */
export const apiGet = async (url: string, options?: RequestInit): Promise<Response> => {
  return apiRequest(url, {
    ...options,
    method: 'GET',
  });
};

/**
 * Função helper para fazer requisições POST
 */
export const apiPost = async (
  url: string,
  data?: any,
  options?: RequestInit
): Promise<Response> => {
  return apiRequest(url, {
    ...options,
    method: 'POST',
    body: data ? JSON.stringify(data) : undefined,
  });
};

/**
 * Função helper para fazer requisições PUT
 */
export const apiPut = async (
  url: string,
  data?: any,
  options?: RequestInit
): Promise<Response> => {
  return apiRequest(url, {
    ...options,
    method: 'PUT',
    body: data ? JSON.stringify(data) : undefined,
  });
};

/**
 * Função helper para fazer requisições DELETE
 */
export const apiDelete = async (url: string, options?: RequestInit): Promise<Response> => {
  return apiRequest(url, {
    ...options,
    method: 'DELETE',
  });
};
