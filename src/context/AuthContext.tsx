/**
 * @fileoverview Contexto de autenticação JWT da aplicação.
 * Gerencia o estado do usuário autenticado, restaura a sessão via `/auth/me` ao iniciar
 * e fornece as funções `login` e `logout`.
 */

import { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { AuthUser, clearTokens, getMeRequest, loginRequest } from '../services/api';

/**
 * Dados e ações disponibilizados pelo contexto de autenticação.
 * @typedef {Object} AuthContextType
 * @property {AuthUser | null} user - Dados do usuário autenticado ou `null` quando desconectado
 * @property {boolean} isLoading - Indica se a restauração inicial da sessão está em andamento
 * @property {boolean} isAuthenticated - Indica se há um usuário autenticado (`!!user`)
 * @property {(userName: string, password: string) => Promise<void>} login - Realiza autenticação com usuário e senha
 * @property {() => void} logout - Limpa os tokens locais e encerra a sessão do usuário
 */
interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (userName: string, password: string) => Promise<void>;
  logout: () => void;
}

/**
 * Contexto React para gerenciamento de autenticação.
 * @type {React.Context<AuthContextType>}
 */
const AuthContext = createContext({} as AuthContextType);

/**
 * Provedor de contexto de autenticação.
 * Inicia com `isLoading` igual a `true`, verifica se há `accessToken` no `localStorage`
 * e consulta `/auth/me` via `getMeRequest()` para restaurar a sessão; em caso de falha,
 * remove os tokens armazenados e redefine `user` para `null`, finalizando `isLoading` como `false`.
 * @component
 * @param {Object} props - Props do componente
 * @param {ReactNode} props.children - Componentes filhos a serem envolvidos pelo provedor
 * @returns {JSX.Element} Provedor com o contexto de autenticação
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    async function restoreSession() {
      const token = localStorage.getItem('accessToken');
      if (!token) {
        setIsLoading(false);
        return;
      }
      try {
        const me = await getMeRequest();
        setUser(me);
      } catch {
        clearTokens();
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    }
    restoreSession();
  }, []);

  /**
   * Autentica o usuário via `loginRequest` e armazena seus dados no estado do contexto.
   * @async
   * @param {string} userName - Nome de usuário
   * @param {string} password - Senha do usuário
   * @returns {Promise<void>}
   */
  async function login(userName: string, password: string) {
    const loggedUser = await loginRequest(userName, password);
    setUser(loggedUser);
  }

  /**
   * Encerra a sessão removendo os tokens JWT do `localStorage` e limpando o usuário do estado.
   */
  function logout() {
    clearTokens();
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        logout
      }}>
      {children}
    </AuthContext.Provider>
  );
}

/**
 * Hook personalizado para acessar o contexto de autenticação.
 * @returns {AuthContextType} Dados e ações do contexto de autenticação
 * @example
 * const { user, isAuthenticated, isLoading, login, logout } = useAuth();
 */
export const useAuth = () => useContext(AuthContext);
