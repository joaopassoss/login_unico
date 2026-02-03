# Login Único com Keycloak

Aplicação React moderna de login único (SSO) integrada com Keycloak, com design minimalista e responsivo.

## 🚀 Tecnologias

- **React 18** com TypeScript
- **Vite** - Build tool moderna e rápida
- **Tailwind CSS** - Estilização utilitária
- **Keycloak JS** - Integração com Keycloak
- **React Router** - Navegação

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
│   │   └── Dashboard.tsx      # Página protegida após login
│   ├── config/
│   │   └── keycloak.ts        # Configuração e funções do Keycloak
│   ├── App.tsx                # Componente raiz com rotas
│   ├── main.tsx               # Ponto de entrada
│   └── index.css              # Estilos globais e Tailwind
├── public/
│   └── silent-check-sso.html  # Página para verificação silenciosa de SSO
└── package.json
```

## 🔐 Configuração do Keycloak

1. Acesse o console administrativo do Keycloak
2. Crie um novo Realm (ou use um existente)
3. Crie um novo Client:
   - Client ID: o mesmo configurado no `.env`
   - Client Protocol: `openid-connect`
   - Access Type: `public` ou `confidential`
   - Valid Redirect URIs: `http://localhost:3000/*`
   - Web Origins: `http://localhost:3000`

## 🎯 Funcionalidades

- Login com username/password
- Login via Keycloak SSO (redirecionamento)
- Logout
- Verificação automática de autenticação
- Atualização automática de tokens
- Proteção de rotas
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
- Atualização automática de tokens expirados
- Verificação de autenticação em rotas protegidas
- HTTPS recomendado em produção

## 📄 Licença

Este projeto é de código aberto e está disponível para uso livre.
