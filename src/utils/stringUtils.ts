/**
 * Converte um client ID do Keycloak em um título amigável
 * 
 * Exemplos:
 * - sistema-sicap -> SICAP
 * - sistema-gestao-pessoal -> Gestão de Pessoal
 * - portal-transparencia -> Portal de Transparência
 * 
 * @param clientId - ID do client no Keycloak
 * @returns Título formatado e amigável
 */
export const formatClientIdToTitle = (clientId: string): string => {
  // Remover prefixos comuns
  let title = clientId
    .replace(/^sistema-/, '')
    .replace(/^portal-/, '')
    .replace(/^app-/, '');
  
  // Converter hífens em espaços
  title = title.replace(/-/g, ' ');
  
  // Capitalizar primeira letra de cada palavra
  title = title
    .split(' ')
    .map(word => {
      // Manter siglas em maiúsculas (ex: SICAP, API)
      if (word.length <= 4 && word === word.toUpperCase()) {
        return word;
      }
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(' ');
  
  return title;
};

/**
 * Gera a URL do sistema baseado no client ID
 * Formato: https://[client-id].tce.ac.gov.br
 * 
 * @param clientId - ID do client no Keycloak
 * @returns URL formatada do sistema
 */
export const generateSystemUrl = (clientId: string): string => {
  return `https://${clientId}.tce.ac.gov.br`;
};

/**
 * Lista de clients padrão do Keycloak que devem ser ignorados
 */
export const DEFAULT_KEYCLOAK_CLIENTS = [
  'account',
  'broker',
  'admin-cli',
  'realm-management',
  'security-admin-console',
  'master-realm',
];

/**
 * Verifica se um client ID é um client padrão do Keycloak
 * 
 * @param clientId - ID do client a verificar
 * @returns true se for um client padrão
 */
export const isDefaultKeycloakClient = (clientId: string): boolean => {
  return DEFAULT_KEYCLOAK_CLIENTS.includes(clientId);
};
