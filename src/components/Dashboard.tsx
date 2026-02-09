import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import keycloak, { logout, getUserProfile, getToken, KEYCLOAK_TOKEN_STORAGE_KEY } from '../config/keycloak'
import { formatClientIdToTitle, isDefaultKeycloakClient } from '../utils/stringUtils'
import { getClientRedirectUrl, getMultipleClientUrls } from '../utils/keycloakClient'

interface Sistema {
  id: string
  nome: string
  url: string
  cor: string
  clientId: string
}

const Dashboard = () => {
  const navigate = useNavigate()
  const [userProfile, setUserProfile] = useState<any>(null)
  const [sistemasDisponiveis, setSistemasDisponiveis] = useState<Sistema[]>([])

  // Cores padrão para os cards (rotaciona entre as cores disponíveis)
  const coresPadrao = [
    '#235b3c',
    '#1f4a33',
    '#1a3d2b',
    '#2d6b4a',
    '#256342',
  ]

  /**
   * Carrega os sistemas dinamicamente do resource_access do token
   * Ignora clients padrão do Keycloak (account, broker, admin-cli, etc)
   * Busca URLs dos sistemas diretamente do Keycloak
   */
  useEffect(() => {
    const profile = getUserProfile()
    setUserProfile(profile)

    // Obter resource_access do token
    const tokenParsed = keycloak.tokenParsed
    if (!tokenParsed) {
      console.warn('Token não disponível')
      setSistemasDisponiveis([])
      return
    }

    const resourceAccess = (tokenParsed as any).resource_access || {}
    
    // Coletar client IDs válidos
    const clientIds: string[] = []
    Object.keys(resourceAccess).forEach((clientId) => {
      // Ignorar clients padrão do Keycloak
      if (isDefaultKeycloakClient(clientId)) {
        return
      }

      // Verificar se o usuário tem pelo menos uma role neste client
      const clientRoles = resourceAccess[clientId]?.roles || []
      if (clientRoles.length > 0) {
        clientIds.push(clientId)
      }
    })

    // Buscar URLs de todos os clients em paralelo
    getMultipleClientUrls(clientIds)
      .then((urlMap) => {
        // Criar lista de sistemas com URLs do Keycloak
        const sistemas: Sistema[] = []
        let corIndex = 0

        clientIds.forEach((clientId) => {
          const url = urlMap.get(clientId) || `https://${clientId}.tce.ac.gov.br`
          
          const sistema: Sistema = {
            id: clientId,
            nome: formatClientIdToTitle(clientId),
            url: url,
            cor: coresPadrao[corIndex % coresPadrao.length],
            clientId: clientId,
          }

          sistemas.push(sistema)
          corIndex++
        })

        // Ordenar sistemas por nome
        sistemas.sort((a, b) => a.nome.localeCompare(b.nome))

        setSistemasDisponiveis(sistemas)
      })
      .catch((error) => {
        console.error('Erro ao buscar URLs dos sistemas:', error)
        // Em caso de erro, criar sistemas com URLs geradas como fallback
        const sistemas: Sistema[] = clientIds.map((clientId, index) => ({
          id: clientId,
          nome: formatClientIdToTitle(clientId),
          url: `https://${clientId}.tce.ac.gov.br`,
          cor: coresPadrao[index % coresPadrao.length],
          clientId: clientId,
        }))
        sistemas.sort((a, b) => a.nome.localeCompare(b.nome))
        setSistemasDisponiveis(sistemas)
      })
  }, [])

  const handleLogout = () => {
    logout()
  }

  /**
   * Manipula o clique em um card de sistema
   * 
   * O token já está disponível no sessionStorage (sincronizado automaticamente).
   * O sistema destino deve validar o cookie de sessão do Keycloak para SSO automático.
   * 
   * Como funciona o SSO:
   * 1. O token está no sessionStorage com a chave: keycloak_token_{realm}
   * 2. O sistema destino pode ler o token do sessionStorage
   * 3. O sistema destino deve validar o token com o Keycloak
   * 4. Se o token for válido, o sistema deve criar uma sessão local
   * 5. Se o token não existir ou for inválido, o sistema deve redirecionar para o Keycloak
   * 
   * Alternativamente, o sistema destino pode usar o cookie de sessão do Keycloak
   * diretamente (se estiver no mesmo domínio ou configurado para compartilhar cookies).
   */
  const handleSistemaClick = (sistema: Sistema) => {
    if (sistema.url && sistema.url !== '#') {
      const token = getToken()

      if (token) {
        // Garantir que o token está no sessionStorage (já está sincronizado, mas garantir)
        // O token já foi salvo no login e é atualizado automaticamente pelo interceptor
        if (typeof window !== 'undefined' && window.sessionStorage) {
          sessionStorage.setItem(KEYCLOAK_TOKEN_STORAGE_KEY, token)
        }

        // Abrir sistema em nova aba
        // O sistema destino deve ler o token do sessionStorage e validar com o Keycloak
        // Veja GUIA_INTEGRACAO_SISTEMAS.md para detalhes de implementação
        window.open(sistema.url, '_blank')
      } else {
        // Se não houver token, redirecionar para login
        navigate('/login')
      }
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <img
                src="/logo.png"
                alt="Logo"
                className="h-10 object-contain"
              />
              <div>
                <h1 className="text-xl font-semibold text-dark-green-800" style={{ fontSize: '1.25rem' }}>
                  Portifólio de Sistemas
                </h1>
                <p className="text-sm text-gray-600" style={{ fontSize: '0.875rem' }}>
                  Tribunal de Contas do Estado do Acre
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-6">
              <div className="text-left">
                <p className="text-dark-green-800 font-medium" style={{ fontSize: '0.875rem' }}>
                  {userProfile?.name || userProfile?.username || 'Usuário'}
                </p>
                <p className="text-gray-600" style={{ fontSize: '0.75rem' }}>
                  {userProfile?.email || 'Usuário autenticado'}
                </p>
              </div>
              <button
                onClick={handleLogout}
                className="px-4 py-2 gradient-button text-white rounded-lg hover:opacity-90 transition-all font-medium"
                style={{ fontSize: '0.875rem' }}
              >
                Sair
              </button>
            </div>
          </div>
        </div>
      </header>
      <div className="w-full h-1.5 bg-dark-green-800 shadow-lg relative z-10"></div>

      {/* Conteúdo Principal */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-grow w-full">
        <div className="mb-6">
          <h2 className="text-dark-green-800 font-semibold mb-2" style={{ fontSize: '1.5rem' }}>
            Sistemas Disponíveis
          </h2>
          <p className="text-gray-600" style={{ fontSize: '0.875rem' }}>
            Selecione um sistema para acessar
          </p>
        </div>

        {/* Grid de Cards Adaptativo */}
        <div
          className="grid gap-6"
          style={{
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))'
          }}
        >
          {sistemasDisponiveis.map((sistema) => (
            <div
              key={sistema.id}
              onClick={() => handleSistemaClick(sistema)}
              className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 cursor-pointer transform hover:-translate-y-1 border border-gray-100 overflow-hidden group flex flex-col"
            >
              {/* Barra superior colorida */}
              <div
                className="h-2 w-full"
                style={{ backgroundColor: sistema.cor || '#235b3c' }}
              ></div>

              {/* Conteúdo do card */}
              <div className="p-6 flex flex-col flex-grow">
                {/* Título */}
                <h3
                  className="font-semibold text-dark-green-800 mb-2 group-hover:text-dark-green-700 transition-colors"
                  style={{ fontSize: '1.125rem' }}
                >
                  {sistema.nome}
                </h3>

                {/* Descrição - removida pois não temos descrição dinâmica */}

                {/* Link/Ação - Fixado na parte inferior */}
                <div className="flex items-center text-dark-green-700 group-hover:text-dark-green-800 transition-colors mt-auto">
                  <span className="text-sm font-medium" style={{ fontSize: '0.875rem' }}>
                    Acessar sistema
                  </span>
                  <svg
                    className="w-4 h-4 ml-2 transform group-hover:translate-x-1 transition-transform"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Mensagem quando não há sistemas */}
        {sistemasDisponiveis.length === 0 && (
          <div className="bg-white rounded-xl shadow-md p-12 text-center">
            <p className="text-gray-600" style={{ fontSize: '1rem' }}>
              Nenhum sistema disponível no momento.
            </p>
          </div>
        )}
      </main>


      <footer className="w-full bg-dark-green-800 py-4 text-center shadow-inner mt-auto">
        <p className="text-white font-medium uppercase tracking-wider" style={{ fontSize: '10px' }}>
          Tribunal de Contas do Estado do Acre
        </p>
      </footer>
    </div >
  )
}

export default Dashboard
