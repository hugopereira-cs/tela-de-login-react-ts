# Tela de Login com React e TypeScript

Aplicação web de autenticação moderna desenvolvida com React, TypeScript e autenticação JWT integrada à API DummyJSON. O projeto demonstra práticas recomendadas de desenvolvimento Front-end, incluindo gerenciamento de formulários, validação de esquemas, roteamento, gerenciamento de estado de autenticação, renovação automática de tokens e alternância de temas.

## 🚀 Tecnologias Utilizadas

- **React 19**: Biblioteca principal para construção da interface.
- **TypeScript**: Superset do JavaScript que adiciona tipagem estática para maior segurança.
- **Vite**: Ferramenta de build rápida para desenvolvimento moderno.
- **React Router**: Roteamento declarativo para navegação entre páginas.
- **Styled Components**: Estilização de componentes utilizando CSS-in-JS.
- **React Hook Form**: Gerenciamento eficiente de formulários com foco em performance.
- **Zod**: Validação de esquemas de dados de forma declarativa e type-safe.
- **DummyJSON Auth API (JWT)**: API REST pública utilizada para autenticação (`accessToken` e `refreshToken`), consulta de sessão e simulação de cadastro.
- **Sonner**: Notificações (toasts) para feedback do usuário.
- **Lucide React**: Ícones em componentes React.

## ✨ Funcionalidades

- **Autenticação JWT com DummyJSON**: Login (`POST /auth/login`), consulta do usuário autenticado (`GET /auth/me`) e renovação automática de token (`POST /auth/refresh`) em respostas HTTP `401`, com persistência de `accessToken` e `refreshToken` no `localStorage`.
- **Cadastro Simulado**: Envio de novo usuário para `POST /users/add` (o DummyJSON apenas simula a criação e não persiste o registro para logins futuros).
- **Sessão Persistente com Loader Inicial**: Ao carregar a aplicação, exibe um indicador de carregamento (`isLoading`) enquanto valida o token salvo em `/auth/me`.
- **Formulários Reativos**: Gerenciamento de estado de inputs através do React Hook Form.
- **Validação em Tempo Real**: Validação de campos acionada no evento `onChange` com feedback instantâneo.
- **Roteamento Dinâmico**: Navegação entre páginas (Welcome, Login, Register, Home) com React Router.
- **Rotas Protegidas**: Acesso restrito à página Home apenas para usuários autenticados.
- **Rotas Públicas**: Redirecionamento automático de usuários autenticados das páginas públicas (`/` , `/login`, `/register`) para `/home`.
- **Gerenciamento de Temas**: Alternância entre tema claro e escuro via Context API.
- **Notificações**: Feedback visual via toasts de sucesso e erro.
- **Toggle de Senha**: Visualização/ocultação de senha em inputs de tipo `password`.

## 🛡️ Regras de Validação

### Login

- **Username (`username`)**:
  - Obrigatório.
- **Senha (`password`)**:
  - Obrigatória.
  - Mínimo de 6 caracteres.

### Registro

- **Nome (`name`)**:
  - Obrigatório.
  - Mínimo de 3 caracteres (dividido em `firstName` e `lastName` no envio).
- **Username (`username`)**:
  - Obrigatório.
- **Senha (`password`)**:
  - Obrigatória.
  - Mínimo de 6 caracteres.
- **Confirmar Senha (`confirmPassword`)**:
  - Obrigatória.
  - Deve coincidir com a senha digitada.

## 📁 Estrutura do Projeto

```text
src/
├── components/           # Componentes reutilizáveis
│   ├── Button/          # Botão com suporte a carregamento
│   ├── Input/           # Input com validação e toggle de senha
│   ├── Container/       # Wrapper centralizado
│   ├── Header/          # Cabeçalho com logout e controles
│   ├── ProtectedRoute/  # Componente para rotas autenticadas
│   ├── PublicRoute/     # Componente para rotas públicas
│   ├── RedirectText/    # Texto com link de redirecionamento
│   └── ThemeToggleButton/ # Botão de alternância de tema
├── context/             # Contextos React
│   ├── AuthContext.tsx  # Gerenciamento de autenticação JWT e sessão
│   └── ThemeContext.tsx # Gerenciamento de tema
├── pages/               # Páginas da aplicação
│   ├── Login/           # Página de login
│   ├── Register/        # Página de registro (simulado)
│   ├── Welcome/         # Página inicial pública
│   └── Home/            # Página inicial autenticada
├── services/            # Serviços externos
│   └── api.ts           # Cliente HTTP e serviço de autenticação JWT (DummyJSON)
├── styles/              # Estilos globais
│   ├── themes.ts        # Definição de temas
│   └── styled.d.ts      # Tipagem para styled-components
├── global.ts            # Estilos globais da aplicação
├── App.tsx              # Componente raiz com roteamento
└── main.tsx             # Ponto de entrada da aplicação
```

## 🛠️ Como Executar

Não é necessário configurar variáveis de ambiente (`.env`), pois a aplicação consome diretamente a API pública `https://dummyjson.com`.

1. Instale as dependências:

```bash
npm install
```

2. Inicie o servidor de desenvolvimento:

```bash
npm run dev
```

3. Para gerar o build de produção:

```bash
npm run build
```

4. Para rodar o linting:

```bash
npm run lint
```

### Credenciais de Teste (DummyJSON)

Como o endpoint `/users/add` apenas simula o cadastro sem persistir o usuário no servidor, utilize um usuário existente do DummyJSON para testar o login:

- **Username**: `emilys`
- **Senha**: `emilyspass`
- Lista completa de usuários de teste: [https://dummyjson.com/users](https://dummyjson.com/users)

## 🔐 Fluxo de Autenticação

1. **Usuário não autenticado**: Acessa a página Welcome (`/`).
2. **Login**: Informa `username` e senha na página `/login`, obtendo `accessToken` e `refreshToken` salvos no `localStorage`.
3. **Registro**: Preenche o formulário em `/register` para envio simulado em `POST /users/add` e é redirecionado para `/login`.
4. **Sessão ativa e restauração**: Ao abrir ou recarregar o app, o `AuthProvider` verifica o `accessToken` e consulta `/auth/me` (com renovação automática via `/auth/refresh` caso receba `401`).
5. **Proteção de rotas**: Tentar acessar `/home` sem autenticação redireciona para `/login`; acessar `/`, `/login` ou `/register` autenticado redireciona para `/home`.
6. **Logout**: Usuário pode encerrar a sessão pelo botão no Header, removendo os tokens do `localStorage`.

## 🎨 Gerenciamento de Temas

A aplicação conta com um sistema de design tokens semânticos suportando dois temas:

- **Tema Escuro** (padrão):
  - Fundo: `#090d16` (slate escuro / obsidiana)
  - Superfície dos Cartões: `#111726`
  - Texto principal: `#f8fafc`
  - Texto secundário: `#94a3b8`
  - Destaque / Ação (`brand`): `#3b82f6`

- **Tema Claro**:
  - Fundo: `#f8fafc` (slate-50 neutro)
  - Superfície dos Cartões: `#ffffff`
  - Texto principal: `#0f172a`
  - Texto secundário: `#475569`
  - Destaque / Ação (`brand`): `#2563eb`

Alternar entre temas através do botão no Header. A escolha é gerenciada via Context API.

## 📚 Componentes e Serviços Principais

### `api.ts`

Centraliza a comunicação HTTP com a API DummyJSON:

- `apiFetch`: Wrapper de `fetch` que injeta o token Bearer e renova o `accessToken` automaticamente em respostas `401`.
- `loginRequest`: Autentica com `username` e `password` e salva os tokens no `localStorage`.
- `registerRequest`: Realiza cadastro simulado via `POST /users/add`.
- `getMeRequest`: Busca os dados do usuário autenticado via `/auth/me`.
- `clearTokens`: Remove `accessToken` e `refreshToken` do `localStorage`.

### `AuthContext`

Gerencia o estado de autenticação, incluindo:

- Usuário autenticado (`user`)
- Estado de carregamento inicial da sessão (`isLoading`)
- Indicador booleano de autenticação (`isAuthenticated`)
- Funções `login` e `logout`

**Hook**: `useAuth()`

### `ThemeContext`

Gerencia o tema da aplicação:

- Tema atual (claro ou escuro)
- Função para alternar tema

**Hook**: `useAppTheme()`

### `ProtectedRoute`

Envolve rotas que requerem autenticação. Redireciona usuários não autenticados para `/login`.

### `PublicRoute`

Envolve rotas públicas. Redireciona usuários autenticados para `/home` se tentarem acessar rotas públicas.

## 📋 Fluxo de Validação de Formulários

Tanto Login quanto Register utilizam:

- **React Hook Form** para gerenciamento do estado do formulário
- **Zod** para definição e validação de schemas
- Validação em modo `onChange` para feedback em tempo real
- Botão submit desabilitado enquanto o formulário for inválido

## 🛡️ Decisões de Autenticação e Segurança

A camada de autenticação foi estruturada para demonstrar o fluxo completo de **JWT (JSON Web Token)** no Front-end de forma organizada e desacoplada da UI:

- **Cliente HTTP centralizado (`apiFetch`)**: todas as requisições autenticadas passam por um wrapper que injeta automaticamente o cabeçalho `Authorization: Bearer <accessToken>` e intercepta respostas `401 Unauthorized` para renovar o token via `/auth/refresh` antes de encerrar a sessão.
- **Access Token + Refresh Token**: o uso de um *Access Token* de vida curta reduz a janela de exposição caso o token seja comprometido, enquanto o *Refresh Token* permite renovar o acesso sem exigir novo login do usuário.
- **Armazenamento (`localStorage` vs. Produção)**: neste projeto de estudo/portfólio consumindo uma API pública de demonstração, os tokens são armazenados no `localStorage` para facilitar a inspeção e implementação do fluxo `Bearer`. Em um ambiente de produção, a abordagem recomendada seria armazenar o token em **Cookies `HttpOnly`**, combinados com `Secure` (apenas HTTPS) e `SameSite=Lax` ou `Strict`, protegendo contra roubo via scripts (**XSS**) e mitigando ataques de **CSRF**.
- **Rotas Protegidas como UX**: o componente `ProtectedRoute` garante uma boa experiência de navegação redirecionando usuários não autenticados para `/login`, sabendo que a segurança real dos dados depende sempre da validação da assinatura do JWT no back-end.
