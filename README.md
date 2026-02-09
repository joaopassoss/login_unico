# Login Único com Keycloak

Aplicação React moderna de login único (SSO) integrada com Keycloak, com design minimalista e responsivo.

## 🚀 Tecnologias

- **React 18** com TypeScript
- **Vite** - Build tool moderna e rápida
- **Tailwind CSS** - Estilização utilitária
- **Keycloak JS** - Integração com Keycloak
- **React Router** - Navegação
- **Axios** - Cliente HTTP com interceptors automáticos

## 📋 Pré-requisitos

- Node.js 18+ e npm/yarn
- Keycloak configurado e rodando

## 🛠️ Instalação

1. Instale as dependências:
```bash
npm install
```

2. Configure as variáveis de ambiente:
Crie um arquivo `.env` na raiz do projeto com:
```
VITE_KEYCLOAK_URL=http://localhost:8080
VITE_KEYCLOAK_REALM=your-realm
VITE_KEYCLOAK_CLIENT_ID=your-client-id
```

3. Inicie o servidor de desenvolvimento:
```bash
npm run dev
```

A aplicação estará disponível em `http://localhost:3000`

## 🎨 Características

- **Design Moderno**: Layout split-screen com painel de boas-vindas e formulário de login
- **Responsivo**: Totalmente adaptável para dispositivos móveis
- **Integração Keycloak**: Suporte completo para autenticação SSO
- **Validação**: Validação de formulários e tratamento de erros
- **Estados de Loading**: Feedback visual durante autenticação
- **Remember Me**: Opção para persistência de sessão

## 📁 Estrutura do Projeto

```
login_unico/
├── src/
│   ├── components/
│   │   ├── Login.tsx          # Componente principal de login
│   │   ├── Dashboard.tsx      # Dashboard dinâmico com sistemas
│   │   └── ProtectedRoute.tsx # Componente de proteção de rotas
│   ├── config/
│   │   └── keycloak.ts        # Configuração e funções do Keycloak
│   ├── utils/
│   │   ├── axios.ts           # Interceptor Axios com autenticação automática
│   │   ├── api.ts             # Funções helper para requisições HTTP
│   │   └── stringUtils.ts     # Utilitários para formatação de strings
│   ├── App.tsx                # Componente raiz com rotas
│   ├── main.tsx               # Ponto de entrada
│   └── index.css              # Estilos globais e Tailwind
├── public/
│   ├── silent-check-sso.html  # Página para verificação silenciosa de SSO
│   └── keycloak-helper.js     # Helper script para sistemas externos
├── GUIA_VALIDACAO_SSO_SISTEMAS.md  # Guia para sistemas destino validarem SSO
├── EXEMPLO_USO_AXIOS.md       # Exemplos de uso do interceptor Axios
└── package.json
```

## 🔐 Configuração do Keycloak

### Realm `tceac`
1. Acesse o console administrativo do Keycloak
2. Configure o Realm `tceac`:
   - **SSO Session Idle**: 1800 segundos (30 minutos de inatividade)
   - **SSO Session Max**: Configurar conforme necessidade

### Client Principal (Portal)
1. Crie um Client para o portal:
   - Client ID: o mesmo configurado no `.env` (ex: `login-auth`)
   - Client Protocol: `openid-connect`
   - Access Type: `public`
   - Valid Redirect URIs: `http://localhost:3000/*` (ou URL de produção)
   - Web Origins: `http://localhost:3000` (ou URL de produção)

### Clients dos Sistemas
Para cada sistema que aparecerá no Dashboard:
1. Crie um Client no Realm `tceac`
2. Configure Mappers:
   - **User Client Role**: Para incluir roles do client no token
   - **Audience**: Para incluir o client ID no token
3. O sistema aparecerá automaticamente no Dashboard se o usuário tiver acesso

### Configuração de Mappers
Para que os sistemas apareçam no Dashboard, configure os seguintes Mappers em cada Client:

1. **User Client Role Mapper**:
   - Name: `client-roles`
   - Client ID: [ID do client]
   - Token Claim Name: `resource_access.${clientId}.roles`
   - Add to access token: `ON`

2. **Audience Mapper**:
   - Name: `audience`
   - Included Client Audience: [ID do client]
   - Add to access token: `ON`

3. **URL Mapper** (Opcional, mas recomendado):
   - Name: `client-url`
   - Token Claim Name: `resource_access.${clientId}.url`
   - Claim value: URL do sistema (ex: `https://sistema-sicap.tce.ac.gov.br`)
   - Add to access token: `ON`
   
   Veja **[GUIA_CONFIGURACAO_URL_CLIENT.md](./GUIA_CONFIGURACAO_URL_CLIENT.md)** para detalhes.

## 🎯 Funcionalidades

### Autenticação
- Login com username/password
- Login via Keycloak SSO (redirecionamento)
- SSO silencioso entre abas (`check-sso` com `silentCheckSsoRedirectUri`)
- Logout
- Verificação automática de autenticação
- Atualização automática de tokens
- Controle de inatividade (1800s) com logout automático

### Dashboard Dinâmico
- **Server-Driven**: Lê sistemas diretamente de `keycloak.tokenParsed.resource_access`
- **Geração Automática**: Cria cards dinamicamente para cada client do Keycloak
- **Filtragem Inteligente**: Ignora clients padrão (account, broker, admin-cli, etc)
- **Nomenclatura Automática**: Converte client IDs em títulos amigáveis (ex: `sistema-sicap` → `SICAP`)
- **URLs do Keycloak**: Busca URLs diretamente do Keycloak (token ou API Admin), com fallback para `https://[client-id].tce.ac.gov.br`

### Interceptor HTTP (Axios)
- **Bearer Token Automático**: Anexa token em todas as requisições
- **Renovação Automática**: Renova token se estiver perto de expirar (30s)
- **Controle de Inatividade**: Logout automático se refresh token falhar (1800s)
- **Retry Automático**: Tenta renovar token em caso de 401

### Proteção de Rotas
- Rotas protegidas com verificação de autenticação
- Dashboard com informações do usuário

## 📝 Scripts Disponíveis

- `npm run dev` - Inicia servidor de desenvolvimento
- `npm run build` - Cria build de produção
- `npm run preview` - Preview do build de produção
- `npm run lint` - Executa o linter

## 🎨 Paleta de Cores

O design utiliza uma paleta minimalista baseada em:
- Branco (#FFFFFF)
- Cinzas suaves (soft-gray-50 a soft-gray-900)
- Gradientes sutis para profundidade visual

## 📱 Responsividade

O layout se adapta automaticamente:
- **Desktop**: Layout split-screen (2/3 - 1/3)
- **Tablet**: Layout empilhado verticalmente
- **Mobile**: Layout otimizado para telas pequenas

## 🔒 Segurança

- Tokens gerenciados pelo Keycloak
- Atualização automática de tokens expirados (30s antes de expirar)
- Controle de inatividade (1800s) com logout automático
- Verificação de autenticação em rotas protegidas
- Interceptor HTTP com renovação automática de tokens
- HTTPS obrigatório em produção
- Tokens armazenados em sessionStorage (não persistem após fechar navegador)

## 📚 Documentação Adicional

- **[GUIA_VALIDACAO_SSO_SISTEMAS.md](./GUIA_VALIDACAO_SSO_SISTEMAS.md)**: Guia completo para sistemas destino validarem SSO
- **[GUIA_CONFIGURACAO_URL_CLIENT.md](./GUIA_CONFIGURACAO_URL_CLIENT.md)**: Como configurar URLs dos sistemas no Keycloak
- **[EXEMPLO_USO_AXIOS.md](./EXEMPLO_USO_AXIOS.md)**: Exemplos de uso do interceptor Axios
- **[GUIA_INTEGRACAO_SISTEMAS.md](./GUIA_INTEGRACAO_SISTEMAS.md)**: Guia de integração geral

## 🔄 Como Funciona o SSO

1. **Login no Portal**: Usuário faz login no portal
2. **Token no sessionStorage**: Token é armazenado em `keycloak_token_{realm}`
3. **Dashboard Dinâmico**: Sistema lê `resource_access` do token e cria cards automaticamente
4. **Clique no Card**: Sistema destino é aberto em nova aba
5. **Validação no Sistema Destino**: Sistema destino lê token do sessionStorage e valida com Keycloak
6. **SSO Automático**: Se token válido, usuário é autenticado automaticamente

Veja `GUIA_VALIDACAO_SSO_SISTEMAS.md` para detalhes de implementação nos sistemas destino.

## 📄 Licença

Este projeto é de código aberto e está disponível para uso livre.
