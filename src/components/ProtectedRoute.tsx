import { Navigate } from 'react-router-dom'
import { isAuthenticated } from '../config/keycloak'

interface ProtectedRouteProps {
  children: React.ReactNode
}

const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  // Verificar se o usuário está autenticado
  if (!isAuthenticated()) {
    // Se não estiver autenticado, redirecionar para a página de login
    return <Navigate to="/login" replace />
  }

  // Se estiver autenticado, renderizar o componente filho
  return <>{children}</>
}

export default ProtectedRoute
