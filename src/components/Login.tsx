import { useState, FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { loginWithPassword, login } from '../config/keycloak'

const Login = () => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const navigate = useNavigate()

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      // Fazer login direto com username e password usando Direct Access Grants
      await loginWithPassword(username, password)
      
      // Se o login for bem-sucedido, redirecionar para o dashboard
      navigate('/dashboard')
    } catch (err) {
      // Tratar erros de autenticação
      const errorMessage = err instanceof Error ? err.message : 'Erro ao fazer login. Verifique suas credenciais.'
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const handleKeycloakLogin = () => {
    // Login via redirecionamento para a página de login do Keycloak
    login()
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-6xl bg-white rounded-2xl shadow-2xl overflow-hidden">
        <div className="flex flex-col lg:flex-row min-h-[600px]">
          {/* Painel Esquerdo - Welcome */}
          <div className="lg:w-2/3 bg-dark-green-800 relative overflow-hidden gradient-soft">
            {/* Elementos geométricos decorativos */}
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute -top-20 -right-20 w-96 h-96 bg-dark-green-700 rounded-full opacity-20 blur-3xl"></div>
              <div className="absolute top-1/2 -left-20 w-80 h-80 bg-dark-green-600 rounded-full opacity-10 blur-3xl"></div>
              <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-dark-green-700 rounded-full opacity-15 blur-2xl"></div>
              
              {/* Formas geométricas sutis */}
              <div className="absolute top-20 left-10 w-32 h-1 bg-dark-green-600 rounded-full rotate-45 opacity-30"></div>
              <div className="absolute top-40 right-20 w-24 h-1 bg-dark-green-600 rounded-full rotate-12 opacity-25"></div>
              <div className="absolute bottom-32 left-1/4 w-40 h-1 bg-dark-green-600 rounded-full -rotate-45 opacity-20"></div>
              <div className="absolute bottom-20 right-1/3 w-28 h-1 bg-dark-green-600 rounded-full rotate-12 opacity-25"></div>
            </div>

            {/* Conteúdo */}
            <div className="relative z-10 h-full flex flex-col justify-center items-center pt-8 p-12 text-white">
              {/* Imagem vetorizada do Tribunal de Contas */}
              <div className="flex justify-center mb-4 w-full">
                <img 
                  src="/vetorizacao.png" 
                  alt="Tribunal de Contas do Estado do Acre" 
                  className="max-w-full max-h-64 object-contain opacity-90"
                />
              </div>
              
              <h1 className="font-bold mb-6 text-white text-center" style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}>
                Portal do Jurisdicionado
              </h1>
        
              <p className="text-green-50 leading-relaxed max-w-xl text-center mx-auto" style={{ fontSize: 'clamp(0.875rem, 1.5vw, 1.125rem)' }}>
                Bem-vindo ao Portifólio de Sistemas do Tribunal de Contas do Estado do Acre.
              </p>
            </div>
          </div>

          {/* Painel Direito - Formulário de Login */}
          <div className="lg:w-1/3 bg-white flex items-center justify-center p-8 lg:p-12">
            <div className="w-full max-w-sm">
              {/* Logo acima do título LOGIN */}
              <div className="flex flex-col items-center mb-6">
                <img 
                  src="/logo.png" 
                  alt="Logo" 
                  className="max-w-xs max-h-24 object-contain mb-3"
                />
                <p className="text-dark-green-800 text-center font-semibold" style={{ fontSize: '0.875rem' }}>
                  Tribunal de Contas do Estado do Acre
                </p>
              </div>
              
              <h2 className="font-medium text-dark-green-800 mb-8 text-center" style={{ fontSize: '1.25rem' }}>
                Acesse sua conta
              </h2>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Campo Username */}
                <div className="relative">
                  <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-dark-green-600">
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                      />
                    </svg>
                  </div>
                  <input
                    type="text"
                    id="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Usuário"
                    required
                    className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-dark-green-500 focus:border-dark-green-500 transition-all text-gray-800 placeholder-gray-400"
                  />
                </div>

                {/* Campo Password */}
                <div className="relative">
                  <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-dark-green-600">
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                      />
                    </svg>
                  </div>
                  <input
                    type="password"
                    id="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Senha"
                    required
                    className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-dark-green-500 focus:border-dark-green-500 transition-all text-gray-800 placeholder-gray-400"
                  />
                </div>

                {/* Forgot Password */}
                {/* <div className="flex items-center justify-end">
                  <a
                    href="#"
                    onClick={(e) => {
                      e.preventDefault()
                      // Implementar lógica de recuperação de senha
                      alert('Funcionalidade de recuperação de senha será implementada')
                    }}
                    className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
                  >
                    Forgot password?
                  </a>
                </div> */}

                {/* Mensagem de Erro */}
                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg" style={{ fontSize: '0.875rem' }}>
                    {error}
                  </div>
                )}

                {/* Botão Login */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full gradient-button text-white font-semibold py-3 rounded-lg transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
                >
                  {loading ? (
                    <span className="flex items-center justify-center">
                      <svg
                        className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      Entrando...
                    </span>
                  ) : (
                    'LOGIN'
                  )}
                </button>

                {/* Botão alternativo Keycloak (opcional) */}
                <div className="relative my-4">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-200"></div>
                  </div>
                  <div className="relative flex justify-center" style={{ fontSize: '0.875rem' }}>
                    <span className="px-2 bg-white text-gray-500">ou</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleKeycloakLogin}
                  className="w-full bg-gray-50 text-dark-green-700 font-semibold py-3 rounded-lg transition-all duration-300 hover:bg-gray-100 border border-gray-200 hover:border-dark-green-300"
                >
                  Login com Keycloak SSO
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Login
