# Guia de Configuração de URL do Client no Keycloak

Este guia explica como configurar a URL de redirecionamento dos sistemas no Keycloak para que apareça automaticamente no Dashboard.

## Visão Geral

O Dashboard busca a URL dos sistemas na seguinte ordem de prioridade:

1. **Do token** (se houver mapper configurado) - **Recomendado**
2. **Via API Admin do Keycloak** (usando atributos do client)
3. **Fallback**: Gera URL baseada no client ID (`https://[client-id].tce.ac.gov.br`)

## Método 1: Incluir URL no Token via Mapper (Recomendado)

Este é o método mais eficiente, pois a URL já vem no token e não requer chamadas adicionais à API.

### Passo 1: Adicionar Atributo ao Client

1. Acesse o Keycloak Admin Console
2. Vá em **Clients** → Selecione o client do sistema
3. Vá na aba **Attributes**
4. Adicione um atributo:
   - **Key**: `url` (ou `redirect_url`, `system_url`, `base_url`)
   - **Value**: A URL completa do sistema (ex: `https://sistema-sicap.tce.ac.gov.br`)

### Passo 2: Criar Mapper para Incluir no Token

1. Ainda na página do client, vá na aba **Client scopes**
2. Clique em **Dedicated scope** (ou crie um novo scope)
3. Vá na aba **Mappers**
4. Clique em **Add mapper** → **By configuration**
5. Selecione **Hardcoded claim** ou **User Attribute**
6. Configure o mapper:

#### Opção A: Hardcoded Claim (URL fixa por client)

- **Name**: `client-url`
- **Token Claim Name**: `resource_access.${clientId}.url`
- **Claim value**: A URL do sistema (ex: `https://sistema-sicap.tce.ac.gov.br`)
- **Add to access token**: `ON`
- **Add to ID token**: `OFF` (opcional)

#### Opção B: User Attribute (URL dinâmica por usuário)

Se você quiser URLs diferentes por usuário:

- **Name**: `client-url`
- **Mapper Type**: `User Attribute`
- **User Attribute**: `url` (ou o nome do atributo que você criou)
- **Token Claim Name**: `resource_access.${clientId}.url`
- **Add to access token**: `ON`

### Passo 3: Verificar no Token

Após configurar, o token deve conter:

```json
{
  "resource_access": {
    "sistema-sicap": {
      "roles": ["user", "admin"],
      "url": "https://sistema-sicap.tce.ac.gov.br"
    }
  }
}
```

## Método 2: Usar Atributos do Client (API Admin)

Se você não quiser usar mappers, pode configurar atributos no client e o sistema buscará via API Admin.

### Passo 1: Adicionar Atributos ao Client

1. Acesse o Keycloak Admin Console
2. Vá em **Clients** → Selecione o client do sistema
3. Vá na aba **Attributes**
4. Adicione um dos seguintes atributos:
   - `url`
   - `redirect_url`
   - `system_url`
   - `base_url`

   Com o valor sendo a URL completa do sistema.

### Passo 2: Configurar Permissões da API Admin

⚠️ **IMPORTANTE**: Este método requer que o client do portal tenha permissões de admin ou use um service account.

1. Vá em **Clients** → Selecione o client do portal (`login-auth`)
2. Vá na aba **Service accounts roles**
3. Adicione a role `view-clients` do realm `realm-management`
4. Ou configure permissões específicas para visualizar clients

### Limitações do Método 2

- Requer permissões de admin
- Faz chamadas adicionais à API (menos performático)
- Pode falhar se não houver permissões adequadas

## Método 3: Usar Base URL do Client

O Keycloak já possui um campo **Base URL** no client que pode ser usado:

1. Acesse o Keycloak Admin Console
2. Vá em **Clients** → Selecione o client do sistema
3. No campo **Root URL** ou **Base URL**, insira a URL do sistema
4. O sistema tentará ler este campo automaticamente

## Exemplo Completo: Configurar Sistema SICAP

### 1. Criar/Editar Client

- **Client ID**: `sistema-sicap`
- **Root URL**: `https://sistema-sicap.tce.ac.gov.br`
- **Valid Redirect URIs**: `https://sistema-sicap.tce.ac.gov.br/*`

### 2. Adicionar Atributo

- **Attributes** → Adicionar:
  - Key: `url`
  - Value: `https://sistema-sicap.tce.ac.gov.br`

### 3. Criar Mapper (Método 1 - Recomendado)

- **Client Scopes** → **Dedicated scope** → **Mappers** → **Add mapper**
- **Name**: `client-url`
- **Token Claim Name**: `resource_access.sistema-sicap.url`
- **Claim value**: `https://sistema-sicap.tce.ac.gov.br`
- **Add to access token**: `ON`

### 4. Verificar

Após fazer login, o token deve conter:

```json
{
  "resource_access": {
    "sistema-sicap": {
      "roles": ["user"],
      "url": "https://sistema-sicap.tce.ac.gov.br"
    }
  }
}
```

## Verificação

Para verificar se está funcionando:

1. Faça login no portal
2. Abra o console do navegador (F12)
3. Execute:
```javascript
const token = sessionStorage.getItem('keycloak_token_tceac');
const payload = JSON.parse(atob(token.split('.')[1]));
console.log(payload.resource_access);
```

Você deve ver a URL no objeto `resource_access` de cada client.

## Troubleshooting

### URL não aparece no Dashboard

1. **Verificar se o mapper está configurado corretamente**:
   - Token Claim Name deve ser: `resource_access.${clientId}.url`
   - Add to access token deve estar `ON`

2. **Verificar se o atributo foi adicionado**:
   - Vá em Clients → Client → Attributes
   - Verifique se o atributo `url` existe

3. **Verificar permissões da API Admin** (se usar Método 2):
   - O client do portal precisa ter permissão para visualizar clients
   - Adicione a role `view-clients` do `realm-management`

4. **Verificar no token**:
   - Use o código de verificação acima
   - Se a URL não estiver no token, o mapper não está funcionando

### Fallback para URL gerada

Se nenhum método funcionar, o sistema usará o fallback:
```
https://[client-id].tce.ac.gov.br
```

Por exemplo, para o client `sistema-sicap`, a URL será:
```
https://sistema-sicap.tce.ac.gov.br
```

## Recomendação

**Use o Método 1 (Mapper no Token)** porque:
- ✅ Mais performático (URL já vem no token)
- ✅ Não requer permissões de admin
- ✅ Funciona offline (URL já está no token)
- ✅ Mais seguro (não expõe API Admin)

## Suporte

Para dúvidas ou problemas na configuração, entre em contato com a equipe de TI do TCE-AC.
