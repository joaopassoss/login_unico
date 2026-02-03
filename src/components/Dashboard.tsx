import { useEffect, useState } from 'react'
import { logout, getUserInfo, getToken } from '../config/keycloak'
import { useNavigate } from 'react-router-dom'

const Dashboard = () => {
  const [userInfo, setUserInfo] = useState<any>(null)
  const navigate = useNavigate()

  useEffect(() => {
    const info = getUserInfo()
    setUserInfo(info)
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold text-dark-green-800">Dashboard</h1>
            <button
              onClick={handleLogout}
              className="px-6 py-2 bg-dark-green-700 text-white rounded-lg hover:bg-dark-green-800 transition-colors"
            >
              Logout
            </button>
          </div>

          <div className="space-y-4">
            <div className="bg-gray-50 rounded-lg p-6">
              <h2 className="text-xl font-semibold text-dark-green-800 mb-4">
                Informações do Usuário
              </h2>
              {userInfo ? (
                <div className="space-y-2 text-gray-600">
                  <p><strong>Username:</strong> {userInfo.preferred_username || 'N/A'}</p>
                  <p><strong>Email:</strong> {userInfo.email || 'N/A'}</p>
                  <p><strong>Nome:</strong> {userInfo.name || 'N/A'}</p>
                  <p><strong>Token (primeiros 50 caracteres):</strong> {getToken()?.substring(0, 50)}...</p>
                </div>
              ) : (
                <p className="text-gray-500">Carregando informações do usuário...</p>
              )}
            </div>

            <div className="bg-gray-50 rounded-lg p-6">
              <h2 className="text-xl font-semibold text-dark-green-800 mb-4">
                Bem-vindo!
              </h2>
              <p className="text-gray-600">
                Você foi autenticado com sucesso via Keycloak. Esta é uma página protegida.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
