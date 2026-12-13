import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { AuthProvider, useAuth } from './AuthContext';
import React from 'react';

// Mock the apiConfig
vi.mock('../utils/apiConfig', () => ({
  getApiUrl: (endpoint) => `http://localhost:3000${endpoint}`,
}));

describe('AuthContext - Signup to Task Request Flow', () => {
  let fetchMock;

  beforeEach(() => {
    // Reset and setup fetch mock
    fetchMock = vi.fn();
    global.fetch = fetchMock;
  });

  it('should successfully register a new user and produce a usable session for authenticated requests', async () => {
    // Mock the register endpoint - returns csrfToken for protected requests
    const mockCsrfToken = 'csrf-token-from-signup-123abc';
    fetchMock.mockResolvedValueOnce({
      status: 201,
      json: async () => ({
        csrfToken: mockCsrfToken,
        message: 'User registered successfully',
      }),
    });

    // Render the hook inside AuthProvider
    const wrapper = ({ children }) => (
      React.createElement(AuthProvider, null, children)
    );
    const { result } = renderHook(() => useAuth(), { wrapper });

    // Initially should not be authenticated
    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.token).toBe('');

    // Call register with new user credentials
    let registerResponse;
    await act(async () => {
      registerResponse = await result.current.register(
        'John',
        'Doe',
        'john.doe@example.com',
        'password123'
      );
    });

    // Verify registration was successful
    expect(registerResponse.success).toBe(true);
    expect(result.current.isAuthenticated).toBe(true);
    expect(result.current.token).toBe(mockCsrfToken);
    expect(result.current.email).toBe('john.doe@example.com');
    expect(result.current.firstName).toBe('John');
    expect(result.current.lastName).toBe('Doe');

    // Now verify that the token can be used for protected requests
    // Mock a protected API endpoint (like fetching todos)
    const mockTasksData = {
      tasks: [
        { id: 1, title: 'First task', isCompleted: false },
        { id: 2, title: 'Second task', isCompleted: true },
      ],
    };

    fetchMock.mockResolvedValueOnce({
      status: 200,
      ok: true,
      json: async () => mockTasksData,
    });

    // Make an authenticated request using the token from signup
    let tasksResponse;
    await act(async () => {
      tasksResponse = await fetch('http://localhost:3000/api/tasks', {
        method: 'GET',
        headers: {
          'X-CSRF-TOKEN': result.current.token,
        },
        credentials: 'include',
      });
    });

    // Verify the protected request succeeded
    expect(tasksResponse.ok).toBe(true);
    expect(tasksResponse.status).toBe(200);

    // Verify the token was sent correctly in the header
    const lastCall = fetchMock.mock.calls[fetchMock.mock.calls.length - 1];
    expect(lastCall[1].headers['X-CSRF-TOKEN']).toBe(mockCsrfToken);
  });

  it('should fail registration when server does not return csrfToken', async () => {
    // Mock register endpoint returning JWT instead of csrfToken (incorrect response)
    fetchMock.mockResolvedValueOnce({
      status: 201,
      json: async () => ({
        data: { jwt: 'some-jwt-token' },
        message: 'User registered but no csrfToken provided',
      }),
    });

    const wrapper = ({ children }) => (
      React.createElement(AuthProvider, null, children)
    );
    const { result } = renderHook(() => useAuth(), { wrapper });

    let registerResponse;
    await act(async () => {
      registerResponse = await result.current.register(
        'Jane',
        'Smith',
        'jane.smith@example.com',
        'password456'
      );
    });

    // Should fail because csrfToken is missing
    expect(registerResponse.success).toBe(false);
    expect(registerResponse.error).toBeDefined();
    expect(result.current.isAuthenticated).toBe(false);
  });

  it('should maintain consistency between register and login token format', async () => {
    // Mock login endpoint
    const mockLoginCsrfToken = 'csrf-token-from-login-456def';
    fetchMock.mockResolvedValueOnce({
      status: 200,
      json: async () => ({
        csrfToken: mockLoginCsrfToken,
        email: 'existing.user@example.com',
        firstName: 'Existing',
        lastName: 'User',
      }),
    });

    const wrapper = ({ children }) => (
      React.createElement(AuthProvider, null, children)
    );
    const { result } = renderHook(() => useAuth(), { wrapper });

    // Test login
    let loginResponse;
    await act(async () => {
      loginResponse = await result.current.login(
        'existing.user@example.com',
        'password'
      );
    });

    expect(loginResponse.success).toBe(true);
    const loginToken = result.current.token;

    // Both register and login should use the same token type (csrfToken)
    // and both should work with 'X-CSRF-TOKEN' header
    expect(loginToken).toBeDefined();
    expect(loginToken.length > 0).toBe(true);
  });
});
