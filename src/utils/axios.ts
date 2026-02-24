import axios, { AxiosInstance, InternalAxiosRequestConfig, AxiosError } from 'axios';
import keycloak, { getToken, updateToken, logout } from '../config/keycloak';

/**
 * Instância do Axios configurada com interceptor de autenticação
 * 
 * Este interceptor:
 * - Anexa automaticamente o Bearer Token em todas as requisições
 * - Renova o token automaticamente se estiver perto de expirar (30s)
 * - Controla inatividade (1800s) - se o refresh token falhar, faz logout automático
 */
const axiosInstance: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
  timeout: 30000,
});

/**
 * Interceptor de requisição
 * Anexa o Bearer Token e renova automaticamente se necessário
 */
axiosInstance.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    try {
      // Atualizar token se estiver perto de expirar (30 segundos)
      // Usar catch silencioso para evitar que erros de rede interrompam requisições
      await updateToken().catch((error) => {
        // Log apenas se for um erro crítico (não NetworkError)
        if (error?.message && !error.message.includes('NetworkError') && !error.message.includes('Failed to fetch')) {
          console.warn('Aviso ao atualizar token (não crítico):', error);
        }
        // Continuar com o token atual mesmo se a atualização falhar
      });
      
      // Obter token atualizado (ou atual se a renovação falhou)
      const token = getToken();
      
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error: any) {
      // Se for um erro de rede, tentar continuar com o token atual
      if (error?.message?.includes('NetworkError') || error?.message?.includes('Failed to fetch')) {
        console.warn('Erro de rede ao atualizar token, usando token atual');
        const token = getToken();
        if (token && config.headers) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      }
      
      console.error('Erro ao atualizar token no interceptor:', error);
      
      // Se o updateToken falhar (ex: refresh token expirado por inatividade),
      // fazer logout automático apenas se não for erro de rede
      // Isso acontece quando o usuário está inativo por mais de 1800s (30 minutos)
      // configurado no Realm do Keycloak
      try {
        await logout();
      } catch (logoutError) {
        console.error('Erro ao fazer logout automático:', logoutError);
      }
      
      // Rejeitar a requisição para que o erro seja tratado pelo componente
      return Promise.reject(error);
    }
    
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

/**
 * Interceptor de resposta
 * Trata erros 401 (Unauthorized) tentando renovar o token
 */
axiosInstance.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };
    
    // Se receber 401 e ainda não tiver tentado renovar o token
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      try {
        // Tentar atualizar o token
        await updateToken();
        const token = getToken();
        
        if (token && originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          
          // Refazer a requisição com o novo token
          return axiosInstance(originalRequest);
        }
      } catch (refreshError) {
        // Se falhar ao renovar (ex: refresh token expirado por inatividade),
        // fazer logout automático
        console.error('Erro ao renovar token após 401:', refreshError);
        try {
          await logout();
        } catch (logoutError) {
          console.error('Erro ao fazer logout automático:', logoutError);
        }
      }
    }
    
    return Promise.reject(error);
  }
);

export default axiosInstance;
