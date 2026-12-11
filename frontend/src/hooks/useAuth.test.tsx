import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import type { PropsWithChildren } from 'react';
import { AuthProvider, useAuth } from './useAuth';

const wrapper = ({ children }: PropsWithChildren) => (
  <AuthProvider>{children}</AuthProvider>
);
const storedValues = new Map<string, string>();

describe('useAuth', () => {
  beforeEach(() => {
    storedValues.clear();
    vi.stubGlobal('localStorage', {
      clear: () => storedValues.clear(),
      getItem: (key: string) => storedValues.get(key) ?? null,
      setItem: (key: string, value: string) => storedValues.set(key, value),
      removeItem: (key: string) => storedValues.delete(key),
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('restores a saved session without an initial loading state', () => {
    const user = { id: 'user-1', email: 'user@example.com' };
    localStorage.setItem('token', 'saved-token');
    localStorage.setItem('user', JSON.stringify(user));

    const { result } = renderHook(() => useAuth(), { wrapper });

    expect(result.current.loading).toBe(false);
    expect(result.current.user).toEqual(user);
    expect(result.current.session).toEqual({ token: 'saved-token' });
  });

  it('ignores malformed saved user data', () => {
    localStorage.setItem('token', 'saved-token');
    localStorage.setItem('user', '{');

    const { result } = renderHook(() => useAuth(), { wrapper });

    expect(result.current.loading).toBe(false);
    expect(result.current.user).toBeNull();
    expect(result.current.session).toBeNull();
  });
});
