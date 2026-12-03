/**
 * @fileoverview Cliente HTTP e serviço de autenticação JWT integrado à API DummyJSON.
 * Gerencia armazenamento e limpeza de tokens (`accessToken` e `refreshToken`) no `localStorage`,
 * renovação automática de sessão em respostas HTTP 401 e requisições de login, cadastro simulado e perfil.
 */

/** URL base da API DummyJSON utilizada pela aplicação. */
const BASE_URL = 'https://dummyjson.com';

/**
 * Dados do usuário autenticado retornados pela API DummyJSON.
 * @typedef {Object} AuthUser
 * @property {number} id - Identificador único do usuário
 * @property {string} username - Nome de usuário
 * @property {string} email - Endereço de e-mail do usuário
 * @property {string} firstName - Primeiro nome do usuário
 * @property {string} lastName - Sobrenome do usuário
 */
export interface AuthUser {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
}

/**
 * Dados enviados para criação simulada de usuário em `/users/add`.
 * @typedef {Object} RegisterPayload
 * @property {string} firstName - Primeiro nome do usuário
 * @property {string} lastName - Sobrenome do usuário
 * @property {string} username - Nome de usuário escolhido
 * @property {string} password - Senha escolhida
 */
export interface RegisterPayload {
  firstName: string;
  lastName: string;
  username: string;
  password: string;
}

/**
 * Resposta da API no endpoint `/auth/login`, incluindo os dados do usuário e os tokens JWT.
 * @typedef {Object} LoginResponse
 * @extends AuthUser
 * @property {string} accessToken - Token JWT de acesso
 * @property {string} refreshToken - Token utilizado para renovar o token de acesso
 */
interface LoginResponse extends AuthUser {
  accessToken: string;
  refreshToken: string;
}

/**
 * Remove `accessToken` e `refreshToken` do `localStorage`, encerrando a sessão local.
 */
export function clearTokens() {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
}

/**
 * Renova o token de acesso utilizando o `refreshToken` salvo no `localStorage`.
 * Envia uma requisição `POST` para `/auth/refresh` com `expiresInMins: 30` e atualiza ambos os tokens.
 * @async
 * @returns {Promise<string | null>} Novo `accessToken` em caso de sucesso, ou `null` se não houver `refreshToken` ou a renovação falhar
 */
async function refreshAccessToken() {
  const refreshToken = localStorage.getItem('refreshToken');
  if (!refreshToken) return null;

  const res = await fetch(`${BASE_URL}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken, expiresInMins: 30 })
  });

  if (!res.ok) return null;

  const data: { accessToken: string; refreshToken: string } = await res.json();
  localStorage.setItem('accessToken', data.accessToken);
  localStorage.setItem('refreshToken', data.refreshToken);

  return data.accessToken;
}

/**
 * Wrapper de `fetch` autenticado para chamadas à API DummyJSON.
 * Envia `Content-Type: application/json` e o cabeçalho `Authorization: Bearer <accessToken>` quando disponível.
 * Em respostas HTTP 401, tenta renovar o token com `refreshAccessToken()`: se falhar, limpa os tokens e retorna a resposta 401;
 * se obtiver sucesso, refaz a requisição uma vez com o novo token.
 * @async
 * @param {string} endpoint - Caminho relativo do endpoint (ex.: `/auth/me`)
 * @param {RequestInit} [options={}] - Opções adicionais do `fetch`
 * @returns {Promise<Response>} Resposta HTTP da requisição original ou da nova tentativa após refresh
 */
export async function apiFetch(endpoint: string, options: RequestInit = {}): Promise<Response> {
  const accessToken = localStorage.getItem('accessToken');

  const makeRequest = (token: string | null) =>
    fetch(`${BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers
      }
    });

  let response = await makeRequest(accessToken);

  if (response.status === 401) {
    const newToken = await refreshAccessToken();
    if (!newToken) {
      clearTokens();
      return response;
    }
    response = await makeRequest(newToken);
  }

  return response;
}

/**
 * Autentica o usuário na API DummyJSON via `POST /auth/login` (com `expiresInMins: 30`).
 * Armazena `accessToken` e `refreshToken` no `localStorage` e retorna os dados básicos do usuário.
 * @async
 * @param {string} username - Nome de usuário
 * @param {string} password - Senha do usuário
 * @returns {Promise<AuthUser>} Dados do usuário autenticado
 * @throws {Error} Lança `Error('Credenciais inválidas')` quando a resposta não é bem-sucedida
 */
export async function loginRequest(username: string, password: string): Promise<AuthUser> {
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password, expiresInMins: 30 })
  });

  if (!res.ok) throw new Error('Credenciais inválidas');

  const data: LoginResponse = await res.json();
  localStorage.setItem('accessToken', data.accessToken);
  localStorage.setItem('refreshToken', data.refreshToken);

  return {
    id: data.id,
    username: data.username,
    email: data.email,
    firstName: data.firstName,
    lastName: data.lastName
  };
}

/**
 * Envia uma requisição `POST /users/add` para criar um usuário na API DummyJSON.
 * Observação: a API DummyJSON apenas simula a criação e não persiste o usuário para logins futuros.
 * @async
 * @param {RegisterPayload} payload - Dados cadastrais do novo usuário
 * @returns {Promise<AuthUser>} Dados do usuário simulado retornado pela API
 * @throws {Error} Lança `Error('Erro ao cadastrar usuário')` quando a resposta não é bem-sucedida
 */
export async function registerRequest(payload: RegisterPayload): Promise<AuthUser> {
  const res = await fetch(`${BASE_URL}/users/add`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  if (!res.ok) throw new Error('Erro ao cadastrar usuário');

  return res.json();
}

/**
 * Obtém os dados do usuário atualmente autenticado por meio de `GET /auth/me` via `apiFetch`,
 * aproveitando a renovação automática de token em caso de resposta 401.
 * @async
 * @returns {Promise<AuthUser>} Dados do usuário autenticado
 * @throws {Error} Lança `Error('Sessão expirada')` quando a requisição não é bem-sucedida
 */
export async function getMeRequest(): Promise<AuthUser> {
  const res = await apiFetch('/auth/me', { method: 'GET' });
  if (!res.ok) throw new Error('Sessão expirada');
  return res.json();
}
