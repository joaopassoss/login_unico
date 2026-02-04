# Guia de Deploy - Login Único

## 📦 Build Concluído

O projeto foi buildado com sucesso! Os arquivos estão na pasta `dist/`.

## 🚀 Opções de Deploy

### 1. Servidor Web (Nginx/Apache)

**Nginx:**
```nginx
server {
    listen 80;
    server_name seu-dominio.com;
    root /var/www/login-unico/dist;
    index index.html;

    # SPA - redireciona todas as rotas para index.html
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Cache para assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

**Apache (.htaccess na pasta dist):**
```apache
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  RewriteRule ^index\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>
```

### 2. Vercel

```bash
# Instalar CLI
npm i -g vercel

# Deploy
vercel

# Deploy em produção
vercel --prod
```

Configure as variáveis de ambiente no painel da Vercel:
- `VITE_KEYCLOAK_URL`
- `VITE_KEYCLOAK_REALM`
- `VITE_KEYCLOAK_CLIENT_ID`

### 3. Netlify

```bash
# Instalar CLI
npm i -g netlify-cli

# Deploy
netlify deploy --dir=dist

# Deploy em produção
netlify deploy --prod --dir=dist
```

Crie um arquivo `netlify.toml` na raiz:
```toml
[build]
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

### 4. GitHub Pages

1. Adicione no `package.json`:
```json
"scripts": {
  "deploy": "npm run build && gh-pages -d dist"
}
```

2. Instale: `npm install --save-dev gh-pages`

3. Execute: `npm run deploy`

### 5. Docker

Crie um `Dockerfile`:
```dockerfile
FROM nginx:alpine
COPY dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

E um `nginx.conf`:
```nginx
server {
    listen 80;
    location / {
        root /usr/share/nginx/html;
        index index.html;
        try_files $uri $uri/ /index.html;
    }
}
```

Build e execute:
```bash
docker build -t login-unico .
docker run -p 80:80 login-unico
```

## ⚙️ Configurações Importantes

### Variáveis de Ambiente

Configure no ambiente de produção:
- `VITE_KEYCLOAK_URL` - URL do servidor Keycloak
- `VITE_KEYCLOAK_REALM` - Realm configurado
- `VITE_KEYCLOAK_CLIENT_ID` - Client ID do Keycloak

### Keycloak - URLs de Redirecionamento

No console do Keycloak, configure:
- **Valid Redirect URIs**: `https://seu-dominio.com/*`
- **Web Origins**: `https://seu-dominio.com`

### HTTPS

⚠️ **IMPORTANTE**: Use HTTPS em produção para segurança dos tokens.

## 📊 Tamanho dos Arquivos

- `index.html`: ~0.73 kB
- CSS: ~17.07 kB (gzip: 3.87 kB)
- JavaScript: ~210.35 kB (gzip: 67.73 kB)

Total: ~228 kB (gzip: ~72 kB)

## ✅ Checklist de Deploy

- [ ] Build executado com sucesso (`npm run build`)
- [ ] Variáveis de ambiente configuradas
- [ ] URLs de redirecionamento atualizadas no Keycloak
- [ ] HTTPS configurado
- [ ] CORS configurado no Keycloak
- [ ] Testado em ambiente de produção
- [ ] Logs de erro monitorados
