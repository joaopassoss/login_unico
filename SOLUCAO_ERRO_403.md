# Solução: Erro 403 ao Buscar URLs dos Sistemas

## Problema

O sistema está recebendo erros **403 (Forbidden)** ao tentar buscar informações dos clients via API Admin do Keycloak. Isso acontece porque o client `login-auth` não tem permissões para acessar a API Admin.

## Solução Recomendada: Configurar Mapper no Token

Esta é a solução mais simples e segura. A URL será incluída diretamente no token, evitando a necessidade de chamadas à API Admin.

---

## Passo a Passo Completo

### Passo 1: Acessar o Keycloak Admin Console

1. Abra o navegador e acesse: `http://localhost:8080`
2. Faça login com suas credenciais de admin
3. Selecione o realm `tce-ac` (ou o realm que você está usando)

### Passo 2: Configurar o Mapper para Cada Sistema

Para cada sistema que você quer aparecer no Dashboard:

#### 2.1. Selecionar o Client do Sistema

1. No menu lateral, clique em **Clients**
2. Na lista, encontre e clique no client do sistema (ex: `sistema_1`, `sistema_2`)
3. Você verá as abas: **Settings**, **Credentials**, **Roles**, etc.

#### 2.2. Ir para Client Scopes

1. Clique na aba **Client scopes** (no topo da página)
2. Você verá uma seção chamada **Default Client Scopes** ou **Dedicated scope**
3. Se houver um **Dedicated scope**, clique nele
4. Se não houver, você pode criar um novo scope ou usar o scope padrão

#### 2.3. Criar o Mapper

1. Na página do scope, clique na aba **Mappers**
2. Clique no botão **Add mapper** (canto superior direito)
3. Selecione **By configuration**
4. Escolha **Hardcoded claim** na lista de tipos

#### 2.4. Configurar o Mapper

Preencha os campos:

- **Name**: `client-url` (ou qualquer nome descritivo)
- **Token Claim Name**: `resource_access.${clientId}.url`
  - ⚠️ **IMPORTANTE**: Substitua `${clientId}` pelo ID real do client
  - Exemplo: Se o client ID é `sistema_1`, use: `resource_access.sistema_1.url`
- **Claim value**: A URL completa do sistema
  - Exemplo: `https://tceac.tc.br/site/`
  - ⚠️ **IMPORTANTE**: Use a URL exata que você quer, sem concatenar com o client ID
- **Add to access token**: **ON** ✅ (muito importante!)
- **Add to ID token**: **OFF** (pode deixar desligado)
- **Add to userinfo**: **OFF** (pode deixar desligado)

#### 2.5. Salvar

1. Clique em **Save** (canto inferior direito)
2. O mapper será criado e aparecerá na lista

### Passo 3: Repetir para Cada Sistema

Repita o **Passo 2** para cada sistema que você quer no Dashboard:
- `sistema_1`
- `sistema_2`
- Qualquer outro client que tenha roles atribuídas ao usuário

### Passo 4: Verificar se Está Funcionando

#### 4.1. Fazer Logout e Login Novamente

1. Faça logout do portal
2. Faça login novamente (para obter um novo token com a URL)

#### 4.2. Verificar no Console do Navegador

1. Abra o portal no navegador
2. Pressione **F12** para abrir o DevTools
3. Vá na aba **Console**
4. Execute o seguinte código:

```javascript
// Obter o token do sessionStorage
const realm = 'tce-ac'; // ou o nome do seu realm
const token = sessionStorage.getItem(`keycloak_token_${realm}`);

if (token) {
  // Decodificar o token
  const payload = JSON.parse(atob(token.split('.')[1]));
  
  // Verificar resource_access
  console.log('Resource Access:', payload.resource_access);
  
  // Verificar URL de um sistema específico
  const clientId = 'sistema_1'; // substitua pelo ID do seu sistema
  if (payload.resource_access && payload.resource_access[clientId]) {
    console.log(`URL do ${clientId}:`, payload.resource_access[clientId].url);
  }
} else {
  console.log('Token não encontrado');
}
```

#### 4.3. Resultado Esperado

Você deve ver algo como:

```json
{
  "sistema_1": {
    "roles": ["user"],
    "url": "https://tceac.tc.br/site/"
  },
  "sistema_2": {
    "roles": ["admin"],
    "url": "https://outro-sistema.tce.ac.gov.br"
  }
}
```

### Passo 5: Testar no Dashboard

1. Acesse o Dashboard
2. Os cards dos sistemas devem aparecer
3. Ao clicar em um card, deve abrir a URL configurada (não a URL concatenada)

---

## Exemplo Prático: Configurar sistema_1

### Dados do Sistema:
- **Client ID**: `sistema_1`
- **URL desejada**: `https://tceac.tc.br/site/`

### Configuração do Mapper:

1. **Client**: `sistema_1`
2. **Client Scopes** → **Dedicated scope** → **Mappers** → **Add mapper**
3. **Tipo**: `Hardcoded claim`
4. **Name**: `client-url`
5. **Token Claim Name**: `resource_access.sistema_1.url`
6. **Claim value**: `https://tceac.tc.br/site/`
7. **Add to access token**: **ON**
8. **Save**

### Resultado no Token:

```json
{
  "resource_access": {
    "sistema_1": {
      "roles": ["user"],
      "url": "https://tceac.tc.br/site/"
    }
  }
}
```

---

## Alternativa: Usar Atributo do Client (Sem Mapper)

Se você não quiser criar mappers, pode usar atributos do client, mas isso ainda requer permissões de admin.

### Passo 1: Adicionar Atributo

1. Vá em **Clients** → Selecione o client do sistema
2. Vá na aba **Attributes**
3. Clique em **Add**
4. Adicione:
   - **Key**: `url`
   - **Value**: `https://tceac.tc.br/site/`
5. Clique em **Save**

### Passo 2: Dar Permissões ao Client do Portal

1. Vá em **Clients** → Selecione o client `login-auth`
2. Vá na aba **Service accounts roles**
3. Clique em **Assign role**
4. Filtre por `realm-management`
5. Selecione a role `view-clients`
6. Clique em **Assign**

⚠️ **Nota**: Este método ainda pode falhar se não houver permissões adequadas. O método do mapper é mais confiável.

---

## Troubleshooting

### Problema: URL ainda não aparece

**Solução 1**: Verifique se o Token Claim Name está correto
- Deve ser: `resource_access.${clientId}.url`
- Substitua `${clientId}` pelo ID real do client (ex: `sistema_1`)

**Solução 2**: Verifique se "Add to access token" está ON
- Vá no mapper e confirme que está marcado

**Solução 3**: Faça logout e login novamente
- O token precisa ser renovado para incluir a nova URL

**Solução 4**: Verifique no console do navegador
- Use o código de verificação acima para ver se a URL está no token

### Problema: URL ainda está concatenada

**Solução**: Verifique se a URL no Claim value está correta
- Deve ser a URL completa: `https://tceac.tc.br/site/`
- Não deve ser: `https://sistema_1.tce.ac.gov.br/site/`

### Problema: Erro 403 continua aparecendo

**Solução**: Isso é normal se você usar o método do mapper
- O sistema tentará buscar via API primeiro, mas se não tiver permissão, usará a URL do token
- Os erros 403 não afetam o funcionamento se a URL estiver no token

---

## Resumo

✅ **Método Recomendado**: Configurar mapper no token
- Mais simples
- Não requer permissões de admin
- Mais performático
- Mais seguro

❌ **Método Alternativo**: Usar API Admin
- Requer permissões de admin
- Menos performático
- Pode falhar com erros 403

---

## Próximos Passos

Após configurar os mappers:

1. ✅ Faça logout e login novamente
2. ✅ Verifique no console se a URL está no token
3. ✅ Teste no Dashboard se os cards aparecem com as URLs corretas
4. ✅ Clique nos cards para verificar se abrem a URL correta

Se tudo estiver funcionando, os erros 403 não são mais um problema, pois o sistema usará a URL do token em vez de buscar via API.
