# Exemplo de Uso do Interceptor Axios

Este documento mostra como usar o interceptor Axios configurado para fazer requisições HTTP com autenticação automática.

## Configuração Automática

O interceptor Axios está configurado em `src/utils/axios.ts` e:
- ✅ Anexa automaticamente o Bearer Token em todas as requisições
- ✅ Renova o token automaticamente se estiver perto de expirar (30s)
- ✅ Controla inatividade (1800s) - se o refresh token falhar, faz logout automático
- ✅ Trata erros 401 (Unauthorized) tentando renovar o token

## Uso Básico

### Importar a instância do Axios

```typescript
import axiosInstance from '../utils/axios';
```

### Exemplo: Requisição GET

```typescript
import axiosInstance from '../utils/axios';

async function buscarDados() {
  try {
    const response = await axiosInstance.get('/api/usuarios');
    console.log('Dados:', response.data);
    return response.data;
  } catch (error) {
    console.error('Erro ao buscar dados:', error);
    throw error;
  }
}
```

### Exemplo: Requisição POST

```typescript
import axiosInstance from '../utils/axios';

async function criarUsuario(dados: { nome: string; email: string }) {
  try {
    const response = await axiosInstance.post('/api/usuarios', dados);
    console.log('Usuário criado:', response.data);
    return response.data;
  } catch (error) {
    console.error('Erro ao criar usuário:', error);
    throw error;
  }
}
```

### Exemplo: Requisição PUT

```typescript
import axiosInstance from '../utils/axios';

async function atualizarUsuario(id: string, dados: { nome: string }) {
  try {
    const response = await axiosInstance.put(`/api/usuarios/${id}`, dados);
    console.log('Usuário atualizado:', response.data);
    return response.data;
  } catch (error) {
    console.error('Erro ao atualizar usuário:', error);
    throw error;
  }
}
```

### Exemplo: Requisição DELETE

```typescript
import axiosInstance from '../utils/axios';

async function deletarUsuario(id: string) {
  try {
    await axiosInstance.delete(`/api/usuarios/${id}`);
    console.log('Usuário deletado com sucesso');
  } catch (error) {
    console.error('Erro ao deletar usuário:', error);
    throw error;
  }
}
```

## Usando as Funções Helper

Você também pode usar as funções helper em `src/utils/api.ts`:

```typescript
import { apiGet, apiPost, apiPut, apiDelete } from '../utils/api';

// GET
const usuarios = await apiGet('/api/usuarios');

// POST
const novoUsuario = await apiPost('/api/usuarios', {
  nome: 'João',
  email: 'joao@example.com'
});

// PUT
const usuarioAtualizado = await apiPut(`/api/usuarios/${id}`, {
  nome: 'João Silva'
});

// DELETE
await apiDelete(`/api/usuarios/${id}`);
```

## Exemplo Completo: React Hook

```typescript
import { useState, useEffect } from 'react';
import axiosInstance from '../utils/axios';

interface Usuario {
  id: string;
  nome: string;
  email: string;
}

export function useUsuarios() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    async function carregarUsuarios() {
      try {
        setCarregando(true);
        const response = await axiosInstance.get<Usuario[]>('/api/usuarios');
        setUsuarios(response.data);
        setErro(null);
      } catch (error: any) {
        setErro(error.message || 'Erro ao carregar usuários');
        console.error('Erro:', error);
      } finally {
        setCarregando(false);
      }
    }

    carregarUsuarios();
  }, []);

  const criarUsuario = async (dados: Omit<Usuario, 'id'>) => {
    try {
      const response = await axiosInstance.post<Usuario>('/api/usuarios', dados);
      setUsuarios(prev => [...prev, response.data]);
      return response.data;
    } catch (error: any) {
      setErro(error.message || 'Erro ao criar usuário');
      throw error;
    }
  };

  const atualizarUsuario = async (id: string, dados: Partial<Usuario>) => {
    try {
      const response = await axiosInstance.put<Usuario>(`/api/usuarios/${id}`, dados);
      setUsuarios(prev => prev.map(u => u.id === id ? response.data : u));
      return response.data;
    } catch (error: any) {
      setErro(error.message || 'Erro ao atualizar usuário');
      throw error;
    }
  };

  const deletarUsuario = async (id: string) => {
    try {
      await axiosInstance.delete(`/api/usuarios/${id}`);
      setUsuarios(prev => prev.filter(u => u.id !== id));
    } catch (error: any) {
      setErro(error.message || 'Erro ao deletar usuário');
      throw error;
    }
  };

  return {
    usuarios,
    carregando,
    erro,
    criarUsuario,
    atualizarUsuario,
    deletarUsuario,
  };
}
```

## Tratamento de Erros

O interceptor trata automaticamente:
- ✅ Renovação de token quando próximo de expirar
- ✅ Logout automático quando refresh token expira (inatividade > 1800s)
- ✅ Retry automático em caso de 401 após renovar token

Para erros de negócio, você deve tratar manualmente:

```typescript
try {
  const response = await axiosInstance.get('/api/usuarios');
  return response.data;
} catch (error: any) {
  if (error.response) {
    // Erro de resposta do servidor (4xx, 5xx)
    console.error('Erro do servidor:', error.response.status, error.response.data);
  } else if (error.request) {
    // Requisição feita mas sem resposta
    console.error('Sem resposta do servidor:', error.request);
  } else {
    // Erro ao configurar a requisição
    console.error('Erro:', error.message);
  }
  throw error;
}
```

## Configuração de Base URL

A base URL pode ser configurada via variável de ambiente:

```env
VITE_API_BASE_URL=https://api.tce.ac.gov.br
```

Se não configurada, as requisições usarão URLs relativas.

## Timeout

O timeout padrão é de 30 segundos. Para alterar:

```typescript
import axiosInstance from '../utils/axios';

// Criar uma nova instância com timeout customizado
const customAxios = axiosInstance.create({
  timeout: 60000, // 60 segundos
});
```

## Interceptores Personalizados

Você pode adicionar interceptores personalizados:

```typescript
import axiosInstance from '../utils/axios';

// Interceptor de requisição personalizado
axiosInstance.interceptors.request.use(
  (config) => {
    // Adicionar header customizado
    config.headers['X-Custom-Header'] = 'valor';
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor de resposta personalizado
axiosInstance.interceptors.response.use(
  (response) => {
    // Processar resposta antes de retornar
    return response;
  },
  (error) => {
    // Tratar erro antes de propagar
    return Promise.reject(error);
  }
);
```

## Notas Importantes

1. **Token automático**: O Bearer Token é adicionado automaticamente, não é necessário adicionar manualmente
2. **Renovação automática**: O token é renovado automaticamente se estiver perto de expirar (30s)
3. **Logout automático**: Se o refresh token expirar (inatividade > 1800s), o usuário é deslogado automaticamente
4. **HTTPS obrigatório**: Em produção, sempre use HTTPS
5. **CORS**: Configure CORS no servidor para permitir requisições do frontend
