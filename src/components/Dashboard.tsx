import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { logout, getUserProfile, hasClientAccess, hasClientRole, getToken, redirectToKeycloakSSO } from '../config/keycloak'

interface Sistema {
  id: string
  nome: string
  descricao: string
  url: string
  icone?: string
  cor?: string
  clientId?: string // ID do client no Keycloak que dá acesso a este sistema
  requiredRole?: string // Role específica necessária (opcional)
  useKeycloakSSO?: boolean // Se true, redireciona para SSO do Keycloak em vez de passar token
  keycloakHelperUrl?: string // URL do helper script (padrão: mesma origem do portal)
}

const Dashboard = () => {
  const navigate = useNavigate()
  const [userProfile, setUserProfile] = useState<any>(null)
  const [sistemasDisponiveis, setSistemasDisponiveis] = useState<Sistema[]>([])

  // Lista completa de sistemas - pode ser substituída por uma chamada de API
  const [todosSistemas] = useState<Sistema[]>([
    {
      id: '1',
      nome: 'Sistema de Controle',
      descricao: 'Gestão e controle de processos administrativos',
      url: '#',
      cor: '#235b3c'
    },
    {
      id: '2',
      nome: 'Portal de Transparência',
      descricao: 'Acesso público às informações e dados',
      url: '#',
      cor: '#1f4a33'
    },
    {
      id: '3',
      nome: 'Sistema de Licitações',
      descricao: 'Gestão de processos licitatórios',
      url: '#',
      cor: '#1a3d2b'
    },
    {
      id: '4',
      nome: 'Gestão de Pessoal',
      descricao: 'Administração de recursos humanos',
      url: '#',
      cor: '#235b3c'
    },
    {
      id: '5',
      nome: 'Controle Orçamentário',
      descricao: 'Acompanhamento e controle orçamentário',
      url: '#',
      cor: '#1f4a33'
    },
    {
      id: '6',
      nome: 'Sistema de Protocolo',
      descricao: 'Gestão de protocolos e documentos',
      url: '#',
      cor: '#1a3d2b'
    },
    {
      id: '7',
      nome: 'Relatórios Gerenciais',
      descricao: 'Geração de relatórios e indicadores',
      url: '#',
      cor: '#235b3c'
    },
    {
      id: '8',
      nome: 'Auditoria Interna',
      descricao: 'Sistema de auditoria e fiscalização',
      url: '#',
      cor: '#1f4a33'
    }
  ])

  // Carregar perfil do usuário e filtrar sistemas baseado nas permissões
  useEffect(() => {
    const profile = getUserProfile()
    setUserProfile(profile)

    // Filtrar sistemas baseado nos clients que o usuário tem acesso
    const sistemasFiltrados = todosSistemas.filter((sistema) => {
      // Se o sistema não tem clientId definido, mostrar para todos (sistemas públicos)
      if (!sistema.clientId) {
        return true
      }

      // Verificar se o usuário tem acesso ao client
      const hasAccess = hasClientAccess(sistema.clientId)

      // Se houver role específica necessária, verificar também
      if (hasAccess && sistema.requiredRole) {
        return hasClientRole(sistema.clientId, sistema.requiredRole)
      }

      return hasAccess
    })

    setSistemasDisponiveis(sistemasFiltrados)
  }, [])

  const handleLogout = () => {
    logout()
  }

  const handleSistemaClick = (sistema: Sistema) => {
    if (sistema.url && sistema.url !== '#') {
      const token = getToken()

      // Opção 1: Se o sistema usar SSO do Keycloak diretamente
      if (sistema.useKeycloakSSO && sistema.clientId) {
        // Redirecionar para SSO do Keycloak
        // O sistema externo deve estar configurado no Keycloak para aceitar SSO
        redirectToKeycloakSSO(sistema.clientId, sistema.url, { kcAction: 'LOGIN' })
        return
      }

      // Opção 2: Token já está no sessionStorage (padrão)
      // O sistema externo pode ler o token do sessionStorage usando:
      // - O helper script: <script src="/keycloak-helper.js"></script>
      // - Ou diretamente: sessionStorage.getItem('keycloak_token_{realm}')
      
      if (token) {
        // Garantir que o token está no sessionStorage (já está, mas garantir)
        // O token já foi salvo no login, mas vamos garantir que está atualizado
        const { KEYCLOAK_TOKEN_STORAGE_KEY } = require('../config/keycloak')
        if (typeof window !== 'undefined' && window.sessionStorage) {
          sessionStorage.setItem(KEYCLOAK_TOKEN_STORAGE_KEY, token)
        }

        // Abrir sistema - o token já está disponível no sessionStorage
        // O sistema externo pode ler usando window.getKeycloakToken() ou
        // window.KeycloakHelper.getToken() se incluir o helper script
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

                {/* Descrição */}
                <p
                  className="text-gray-600 mb-4 flex-grow"
                  style={{
                    fontSize: '0.875rem',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden'
                  }}
                >
                  {sistema.descricao}
                </p>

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
