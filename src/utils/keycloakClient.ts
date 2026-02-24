import keycloak, { getToken } from '../config/keycloak';

/**
 * Interface para informações do client do Keycloak
 */
export interface KeycloakClientInfo {
  id: string;
  clientId: string;
  name?: string;
  description?: string;
  baseUrl?: string;
  rootUrl?: string;
  redirectUris?: string[];
  attributes?: Record<string, string[]>;
  [key: string]: any; // Para campos adicionais da API
}

/**
 * Obtém a URL de redirecionamento de um client do Keycloak
 * 
 * Tenta obter a URL na seguinte ordem:
 * 1. Do token (se houver mapper configurado no Keycloak)
 * 2. Via API Admin do Keycloak (usando atributos do client)
 * 3. Fallback: gera URL baseada no client ID
 * 
 * @param clientId - ID do client no Keycloak
 * @returns URL de redirecionamento do sistema
 */
export async function getClientRedirectUrl(clientId: string): Promise<string> {
  // 1. Tentar obter do token (se houver mapper configurado)
  const urlFromToken = getClientUrlFromToken(clientId);
  if (urlFromToken) {
    return urlFromToken;
  }

  // 2. Tentar obter via API Admin do Keycloak
  try {
    const clientInfo = await fetchClientInfoFromKeycloak(clientId);
    if (!clientInfo) {
      throw new Error('Client info não disponível');
    }

    // Prioridade 1: Atributos customizados do client (mais confiável)
    if (clientInfo.attributes) {
      const urlAttribute = clientInfo.attributes['url'] || 
                          clientInfo.attributes['redirect_url'] ||
                          clientInfo.attributes['system_url'] ||
                          clientInfo.attributes['base_url'];
      
      if (urlAttribute && urlAttribute.length > 0) {
        return urlAttribute[0];
      }
    }

    // Prioridade 2: Base URL do client
    if (clientInfo.baseUrl) {
      return clientInfo.baseUrl;
    }

    // Prioridade 3: Root URL (se disponível na resposta)
    // Nota: A API Admin pode retornar 'rootUrl' em vez de 'baseUrl'
    const rootUrl = (clientInfo as any).rootUrl;
    if (rootUrl) {
      return rootUrl;
    }
    
    // Prioridade 4: Primeiro redirectUri válido (filtrar callbacks do Keycloak)
    if (clientInfo.redirectUris && clientInfo.redirectUris.length > 0) {
      // Filtrar redirectUris que não sejam do Keycloak ou localhost
      const systemUrl = clientInfo.redirectUris.find(uri => {
        const uriLower = uri.toLowerCase();
        return !uriLower.includes('keycloak') && 
               !uriLower.includes('localhost') &&
               !uriLower.includes('127.0.0.1') &&
               (uri.startsWith('http://') || uri.startsWith('https://'));
      });
      
      if (systemUrl) {
        try {
          const urlObj = new URL(systemUrl);
          // Manter o pathname completo, removendo apenas wildcards no final
          let pathname = urlObj.pathname;
          // Remover wildcards como /*, /**, etc do final do path
          pathname = pathname.replace(/\/\*+$/, '');
          // Construir URL completa mantendo o path
          return `${urlObj.protocol}//${urlObj.host}${pathname}`;
        } catch {
          // Se não conseguir fazer parse, retornar a URL original removendo apenas wildcards
          return systemUrl.replace(/\/\*+$/, '');
        }
      }
    }
  } catch (error) {
    console.warn(`Erro ao buscar URL do client ${clientId} via API:`, error);
  }

  // 3. Fallback: gerar URL baseada no client ID
  return `https://${clientId}.tce.ac.gov.br`;
}

/**
 * Tenta obter a URL do client diretamente do token
 * Isso requer que um mapper seja configurado no Keycloak para incluir a URL no token
 * 
 * Exemplo de mapper no Keycloak:
 * - Type: User Attribute
 * - User Attribute: url (ou outro atributo)
 * - Token Claim Name: resource_access.${clientId}.url
 * - Add to access token: ON
 * 
 * @param clientId - ID do client
 * @returns URL se encontrada no token, null caso contrário
 */
function getClientUrlFromToken(clientId: string): string | null {
  const tokenParsed = keycloak.tokenParsed;
  if (!tokenParsed) {
    return null;
  }

  // Tentar obter do resource_access
  const resourceAccess = (tokenParsed as any).resource_access || {};
  const clientAccess = resourceAccess[clientId];
  
  if (clientAccess?.url) {
    return clientAccess.url;
  }

  // Tentar obter de um claim customizado
  const customClaim = (tokenParsed as any)[`client_${clientId}_url`] ||
                     (tokenParsed as any)[`system_${clientId}_url`];
  
  if (customClaim) {
    return customClaim;
  }

  return null;
}

/**
 * Busca informações do client via API Admin do Keycloak
 * 
 * IMPORTANTE: Requer que o client do portal tenha permissões de admin
 * ou que seja usado um service account com permissões adequadas.
 * 
 * Alternativamente, configure um mapper no Keycloak para incluir a URL no token.
 * 
 * @param clientId - ID do client
 * @returns Informações do client ou null em caso de erro
 */
async function fetchClientInfoFromKeycloak(clientId: string): Promise<KeycloakClientInfo | null> {
  try {
    const token = getToken();
    if (!token) {
      throw new Error('Token não disponível');
    }

    const keycloakUrl = import.meta.env.VITE_KEYCLOAK_URL || 'http://localhost:8080';
    const realm = import.meta.env.VITE_KEYCLOAK_REALM || 'tceac';

    // Usar proxy em desenvolvimento para evitar problemas de CORS
    const isDevelopment = import.meta.env.DEV;
    const apiUrl = isDevelopment && keycloakUrl.includes('localhost')
      ? `/keycloak/admin/realms/${realm}/clients?clientId=${clientId}`
      : `${keycloakUrl}/admin/realms/${realm}/clients?clientId=${clientId}`;

    // Buscar informações do client via API Admin
    const response = await fetch(
      apiUrl,
      {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      // Se não tiver permissão de admin, retornar null
      if (response.status === 403 || response.status === 401) {
        console.warn(`Sem permissão para buscar informações do client ${clientId} via API Admin`);
        return null;
      }
      throw new Error(`Erro ao buscar client: ${response.status}`);
    }

    const clients: KeycloakClientInfo[] = await response.json();
    
    if (clients.length === 0) {
      return null;
    }

    return clients[0];
  } catch (error) {
    console.error(`Erro ao buscar informações do client ${clientId}:`, error);
    return null;
  }
}

/**
 * Busca informações de múltiplos clients de uma vez
 * Útil para carregar URLs de vários sistemas simultaneamente
 * 
 * @param clientIds - Array de IDs dos clients
 * @returns Map com clientId -> URL
 */
export async function getMultipleClientUrls(
  clientIds: string[]
): Promise<Map<string, string>> {
  const urlMap = new Map<string, string>();
  
  // Buscar URLs em paralelo
  const promises = clientIds.map(async (clientId) => {
    const url = await getClientRedirectUrl(clientId);
    return { clientId, url };
  });

  const results = await Promise.all(promises);
  
  results.forEach(({ clientId, url }) => {
    urlMap.set(clientId, url);
  });

  return urlMap;
}
