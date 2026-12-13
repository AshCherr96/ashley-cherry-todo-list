import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { MemoryRouter } from 'react-router';
import Recaptcha from './Recaptcha';
import RegistrationPage from '../pages/RegistrationPage';

const register = vi.fn();

vi.mock('../contexts/AuthContext', () => ({
  useAuth: () => ({ register, isAuthenticated: false }),
}));

afterEach(() => {
  cleanup();
  document.querySelectorAll('script[src*="recaptcha/api.js"]').forEach((script) => script.remove());
  delete window.grecaptcha;
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

describe('reCAPTCHA loading', () => {
  it('ignores a script failure after the component unmounts', async () => {
    vi.stubEnv('VITE_RECAPTCHA_SITE_KEY', 'test-key');
    const onChange = vi.fn();
    const onLoadStatusChange = vi.fn();
    const { unmount } = render(<Recaptcha onChange={onChange} onLoadStatusChange={onLoadStatusChange} />);
    const script = document.querySelector('script[src*="recaptcha/api.js"]');

    unmount();
    await act(async () => fireEvent.error(script));

    expect(onChange).not.toHaveBeenCalled();
    expect(onLoadStatusChange).not.toHaveBeenCalled();
    expect(script.isConnected).toBe(false);
  });

  it('shows failures, retries loading, and allows registration after verification', async () => {
    vi.stubEnv('VITE_RECAPTCHA_SITE_KEY', 'test-key');
    let finishRegistration;
    register
      .mockImplementationOnce(() => new Promise((resolve) => { finishRegistration = resolve; }))
      .mockResolvedValueOnce({ success: true });
    const { container } = render(
      <MemoryRouter>
        <RegistrationPage />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText('First Name:'), { target: { value: 'Jane' } });
    fireEvent.change(screen.getByLabelText('Last Name:'), { target: { value: 'Doe' } });
    fireEvent.change(screen.getByLabelText('Email Address:'), { target: { value: 'jane@example.com' } });
    fireEvent.change(screen.getByLabelText('Password:'), { target: { value: 'Password1!' } });
    fireEvent.change(screen.getByLabelText('Confirm Password:'), { target: { value: 'Password1!' } });
    fireEvent.submit(container.querySelector('form'));
    expect(register).not.toHaveBeenCalled();
    expect(screen.queryByText('Please complete the reCAPTCHA')).not.toBeInTheDocument();

    const firstScript = document.querySelector('script[src*="recaptcha/api.js"]');
    await act(async () => fireEvent.error(firstScript));
    expect(firstScript.isConnected).toBe(false);
    expect(screen.getByRole('alert')).toHaveTextContent('Unable to load reCAPTCHA');
    fireEvent.submit(container.querySelector('form'));
    expect(register).not.toHaveBeenCalled();
    expect(screen.queryByText('Please complete the reCAPTCHA')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Retry reCAPTCHA' }));
    expect(register).not.toHaveBeenCalled();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    const secondScript = document.querySelector('script[src*="recaptcha/api.js"]');
    expect(secondScript).not.toBe(firstScript);
    await act(async () => fireEvent.load(secondScript));
    expect(secondScript.isConnected).toBe(false);
    expect(screen.getByRole('alert')).toHaveTextContent('Unable to load reCAPTCHA');

    fireEvent.click(screen.getByRole('button', { name: 'Retry reCAPTCHA' }));
    const renderWidget = vi.fn(() => 0);
    window.grecaptcha = { ready: (callback) => callback(), render: renderWidget, reset: vi.fn() };
    const thirdScript = document.querySelector('script[src*="recaptcha/api.js"]');
    await act(async () => fireEvent.load(thirdScript));
    await waitFor(() => expect(renderWidget).toHaveBeenCalledOnce());
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByText('Please complete the reCAPTCHA')).toBeInTheDocument();

    act(() => renderWidget.mock.calls[0][1].callback('verified-token'));
    expect(screen.queryByText('Please complete the reCAPTCHA')).not.toBeInTheDocument();
    fireEvent.submit(container.querySelector('form'));
    expect(register).toHaveBeenCalledWith(
      'Jane', 'Doe', 'jane@example.com', 'Password1!', 'verified-token'
    );
    expect(window.grecaptcha.reset).not.toHaveBeenCalled();

    await act(async () => finishRegistration({ success: false, error: 'Registration failed' }));
    expect(screen.getByText('Registration failed')).toBeInTheDocument();
    expect(window.grecaptcha.reset).toHaveBeenCalledExactlyOnceWith(0);

    fireEvent.submit(container.querySelector('form'));
    expect(register).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Please complete the reCAPTCHA')).toBeInTheDocument();

    act(() => renderWidget.mock.calls[0][1].callback('fresh-token'));
    fireEvent.submit(container.querySelector('form'));
    await waitFor(() => expect(register).toHaveBeenCalledWith(
      'Jane', 'Doe', 'jane@example.com', 'Password1!', 'fresh-token'
    ));
    expect(window.grecaptcha.reset).toHaveBeenCalledTimes(2);
  });

  it('reports a missing site key without offering an ineffective retry', () => {
    vi.stubEnv('VITE_RECAPTCHA_SITE_KEY', '');
    const onLoadStatusChange = vi.fn();
    render(<Recaptcha onChange={vi.fn()} onLoadStatusChange={onLoadStatusChange} />);

    expect(screen.getByRole('alert')).toHaveTextContent('reCAPTCHA is not configured');
    expect(screen.queryByRole('button', { name: 'Retry reCAPTCHA' })).not.toBeInTheDocument();
    expect(onLoadStatusChange).toHaveBeenCalledWith('error');
  });
});
