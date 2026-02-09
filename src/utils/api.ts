/**
 * API Utils - Funções helper para requisições HTTP
 * 
 * NOTA: Este arquivo mantém compatibilidade com a API anterior usando fetch.
 * Para novas implementações, recomenda-se usar diretamente o axiosInstance de src/utils/axios.ts
 * que já possui interceptors configurados automaticamente.
 * 
 * Exemplo de uso do axios interceptor:
 * ```typescript
 * import axiosInstance from '../utils/axios';
 * 
 * const response = await axiosInstance.get('/api/endpoint');
 * const data = response.data;
 * ```
 */

import axiosInstance from './axios';
import { AxiosRequestConfig } from 'axios';

/**
 * Função helper para fazer requisições GET usando Axios
 * O interceptor já adiciona automaticamente o Bearer Token e renova se necessário
 */
export const apiGet = async <T = any>(
  url: string,
  config?: AxiosRequestConfig
): Promise<T> => {
  const response = await axiosInstance.get<T>(url, config);
  return response.data;
};

/**
 * Função helper para fazer requisições POST usando Axios
 * O interceptor já adiciona automaticamente o Bearer Token e renova se necessário
 */
export const apiPost = async <T = any>(
  url: string,
  data?: any,
  config?: AxiosRequestConfig
): Promise<T> => {
  const response = await axiosInstance.post<T>(url, data, config);
  return response.data;
};

/**
 * Função helper para fazer requisições PUT usando Axios
 * O interceptor já adiciona automaticamente o Bearer Token e renova se necessário
 */
export const apiPut = async <T = any>(
  url: string,
  data?: any,
  config?: AxiosRequestConfig
): Promise<T> => {
  const response = await axiosInstance.put<T>(url, data, config);
  return response.data;
};

/**
 * Função helper para fazer requisições DELETE usando Axios
 * O interceptor já adiciona automaticamente o Bearer Token e renova se necessário
 */
export const apiDelete = async <T = any>(
  url: string,
  config?: AxiosRequestConfig
): Promise<T> => {
  const response = await axiosInstance.delete<T>(url, config);
  return response.data;
};

/**
 * Função helper para fazer requisições PATCH usando Axios
 * O interceptor já adiciona automaticamente o Bearer Token e renova se necessário
 */
export const apiPatch = async <T = any>(
  url: string,
  data?: any,
  config?: AxiosRequestConfig
): Promise<T> => {
  const response = await axiosInstance.patch<T>(url, data, config);
  return response.data;
};

// Exportar a instância do axios para uso direto se necessário
export { axiosInstance };
