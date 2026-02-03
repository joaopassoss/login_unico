# Prompt para Cursor - Frontend de Login Único com Keycloak

Crie um frontend de login único (SSO) que integre com Keycloak para autenticação. Use React ou Angular (escolha a tecnologia mais adequada).

## Requisitos Técnicos:
- Framework: React ou Angular
- Autenticação: Integração com Keycloak
- Validação de tokens e sessão
- Gerenciamento de estado de autenticação
- Redirecionamento após login bem-sucedido

## Design:
- Layout dividido em duas seções verticais:
  - **Painel Esquerdo (60-70% da largura):**
    - Fundo em tons de branco/cinza claro com gradiente sutil
    - Título de boas-vindas grande e elegante
    - Texto descritivo sobre o sistema
    - Formas abstratas geométricas sutis em tons de cinza/branco para dar profundidade
  
  - **Painel Direito (30-40% da largura):**
    - Fundo branco limpo
    - Título "USER LOGIN" ou "LOGIN" em fonte sans-serif moderna
    - Campos de entrada:
      - Email/Usuário (com ícone de usuário à esquerda)
      - Senha (com ícone de cadeado à esquerda)
      - Campos com bordas arredondadas e fundo levemente acinzentado
    - Checkbox "Remember me" à esquerda
    - Link "Forgot password?" à direita
    - Botão "LOGIN" grande e destacado com gradiente sutil em tons de cinza/branco
    - Botão deve ter bordas arredondadas

## Paleta de Cores:
- Tons predominantes: branco, cinza claro, cinza médio
- Gradientes sutis em escala de cinza
- Acentos em cinza escuro para textos e botões
- Manter contraste adequado para acessibilidade

## Funcionalidades:
1. Formulário de login com validação de campos
2. Integração com Keycloak para autenticação
3. Tratamento de erros de login
4. Loading state durante autenticação
5. Redirecionamento após login bem-sucedido
6. Opção de "Remember me" (persistência de sessão)
7. Link funcional para recuperação de senha

## Estrutura do Projeto:
- Componentes reutilizáveis e bem organizados
- Separação de lógica de autenticação
- Configuração do Keycloak em arquivo separado
- Responsivo (mobile-first ou adaptável)
- Código limpo e bem documentado

## Bibliotecas Sugeridas (se React):
- React Router para navegação
- Axios ou Fetch para requisições
- @react-keycloak/web ou keycloak-js para integração
- Styled-components ou Tailwind CSS para estilização

## Bibliotecas Sugeridas (se Angular):
- Angular Router
- HttpClient
- keycloak-angular para integração
- Angular Material ou Tailwind CSS para estilização

Crie um design moderno, minimalista e elegante, mantendo a simplicidade visual mas com uma experiência de usuário profissional.
