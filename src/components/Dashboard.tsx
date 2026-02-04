import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

interface Sistema {
  id: string
  nome: string
  descricao: string
  url: string
  icone?: string
  cor?: string
}

const Dashboard = () => {
  const navigate = useNavigate()

  // Lista de sistemas disponíveis - pode ser substituída por uma chamada de API
  const [sistemas] = useState<Sistema[]>([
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

  const handleLogout = () => {
    navigate('/login')
  }

  const handleSistemaClick = (sistema: Sistema) => {
    if (sistema.url && sistema.url !== '#') {
      window.open(sistema.url, '_blank')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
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
                  João Pedro
                </p>
                <p className="text-gray-600" style={{ fontSize: '0.75rem' }}>
                  Analista de Tecnologia da Informação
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

      {/* Conteúdo Principal */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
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
          {sistemas.map((sistema) => (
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
                {/* Ícone ou círculo colorido */}
                <div className="mb-4">
                  <div 
                    className="w-12 h-12 rounded-lg flex items-center justify-center text-white font-bold"
                    style={{ backgroundColor: sistema.cor || '#235b3c' }}
                  >
                    {sistema.nome.charAt(0)}
                  </div>
                </div>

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
        {sistemas.length === 0 && (
          <div className="bg-white rounded-xl shadow-md p-12 text-center">
            <p className="text-gray-600" style={{ fontSize: '1rem' }}>
              Nenhum sistema disponível no momento.
            </p>
          </div>
        )}
      </main>
    </div>
  )
}

export default Dashboard
