import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../api';
import { parseJwtToken, isTokenExpired } from '../utils';
import type { UserInfo, TokenResponse } from '../types';

interface AuthContextType {
  user: UserInfo | null;
  isAuthenticated: boolean;
  authChecked: boolean;
  roles: string[];
  permissions: string[];
  modules: string[];
  tenantSlug?: string;
  hasModule: (moduleCode: string) => boolean;
  hasPermission: (permissionCode: string) => boolean;
  hasRole: (roleName: string) => boolean;
  login: (tokenOrResponse: TokenResponse | string) => void;
  logout: () => Promise<void>;
  refreshToken: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authState, setAuthState] = useState<{
    user: UserInfo | null;
    isAuthenticated: boolean;
    authChecked: boolean;
  }>(() => {
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const urlToken = urlParams.get('token') || urlParams.get('accessToken');
      const urlRefreshToken = urlParams.get('refreshToken');
      const urlTenant = urlParams.get('tenant') || urlParams.get('tenantSlug');

      let activeToken: string | null = null;

      if (urlTenant) {
        authService.setLastTenantSlug(urlTenant);
      }

      if (urlToken) {
        authService.setTokens(urlToken, urlRefreshToken || undefined);
        activeToken = urlToken;

        urlParams.delete('token');
        urlParams.delete('accessToken');
        urlParams.delete('refreshToken');
        urlParams.delete('tenant');
        urlParams.delete('tenantSlug');
        const newSearch = urlParams.toString();
        const newUrl = window.location.pathname + (newSearch ? `?${newSearch}` : '') + window.location.hash;
        window.history.replaceState({}, document.title, newUrl);
      } else {
        activeToken = authService.getAccessToken();
      }

      if (activeToken && !isTokenExpired(activeToken, 0)) {
        const parsedUser = parseJwtToken(activeToken);
        if (parsedUser) {
          return {
            user: parsedUser,
            isAuthenticated: true,
            authChecked: true,
          };
        }
      }

      if (activeToken && isTokenExpired(activeToken, 0) && authService.getRefreshToken()) {
        return {
          user: parseJwtToken(activeToken),
          isAuthenticated: false,
          authChecked: false,
        };
      }

      if (activeToken) {
        authService.clearTokens();
      }

      return {
        user: null,
        isAuthenticated: false,
        authChecked: true,
      };
    } catch (e) {
      console.warn('Auth initialization notice:', e);
      return {
        user: null,
        isAuthenticated: false,
        authChecked: true,
      };
    }
  });

  useEffect(() => {
    if (!authState.authChecked) {
      authService
        .refreshToken()
        .then((tokens) => {
          const parsed = parseJwtToken(tokens.accessToken);
          setAuthState({
            user: parsed,
            isAuthenticated: !!parsed,
            authChecked: true,
          });
        })
        .catch(() => {
          authService.clearTokens();
          setAuthState({
            user: null,
            isAuthenticated: false,
            authChecked: true,
          });
        });
    }
  }, [authState.authChecked]);

  const login = useCallback((tokenOrResponse: TokenResponse | string) => {
    let accessToken = '';
    let refreshTokenVal: string | undefined;

    if (typeof tokenOrResponse === 'string') {
      accessToken = tokenOrResponse;
    } else {
      accessToken = tokenOrResponse.accessToken;
      refreshTokenVal = tokenOrResponse.refreshToken;
    }

    authService.setTokens(accessToken, refreshTokenVal);
    const parsedUser = parseJwtToken(accessToken);

    setAuthState({
      user: parsedUser,
      isAuthenticated: !!parsedUser,
      authChecked: true,
    });
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    setAuthState({
      user: null,
      isAuthenticated: false,
      authChecked: true,
    });
  }, []);

  const refreshToken = useCallback(async () => {
    const tokens = await authService.refreshToken();
    const parsed = parseJwtToken(tokens.accessToken);
    setAuthState({
      user: parsed,
      isAuthenticated: !!parsed,
      authChecked: true,
    });
  }, []);

  const roles = authState.user?.roles || [];
  const permissions = authState.user?.permissions || [];
  const modules = authState.user?.modules || [];
  const tenantSlug = authState.user?.tenantSlug || authService.getLastTenantSlug() || undefined;

  const hasRole = useCallback(
    (roleName: string) =>
      roles.some((r) => r.toLowerCase() === roleName.toLowerCase()),
    [roles]
  );

  const hasPermission = useCallback(
    (permissionCode: string) =>
      permissions.some((p) => p.toLowerCase() === permissionCode.toLowerCase()),
    [permissions]
  );

  const hasModule = useCallback(
    (moduleCode: string) =>
      modules.some((m) => m.toLowerCase() === moduleCode.toLowerCase()),
    [modules]
  );

  return (
    <AuthContext.Provider
      value={{
        user: authState.user,
        isAuthenticated: authState.isAuthenticated,
        authChecked: authState.authChecked,
        roles,
        permissions,
        modules,
        tenantSlug,
        hasModule,
        hasPermission,
        hasRole,
        login,
        logout,
        refreshToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
