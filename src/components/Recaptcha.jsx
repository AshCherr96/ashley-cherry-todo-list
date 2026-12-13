import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';

const SCRIPT_SRC = 'https://www.google.com/recaptcha/api.js?render=explicit';
let scriptPromise;

function loadRecaptcha() {
  if (window.grecaptcha?.render) return Promise.resolve(window.grecaptcha);
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = SCRIPT_SRC;
      script.async = true;
      const handleError = () => {
        script.remove();
        scriptPromise = undefined;
        reject(new Error('Failed to load reCAPTCHA'));
      };
      script.onload = () => {
        if (!window.grecaptcha?.ready || !window.grecaptcha?.render) {
          handleError();
          return;
        }
        window.grecaptcha.ready(() => resolve(window.grecaptcha));
      };
      script.onerror = handleError;
      document.head.appendChild(script);
    });
  }
  return scriptPromise;
}

const Recaptcha = forwardRef(function Recaptcha({ onChange, onLoadStatusChange }, ref) {
  const containerRef = useRef(null);
  const widgetIdRef = useRef();
  const onChangeRef = useRef(onChange);
  const [loadError, setLoadError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const siteKey = import.meta.env.VITE_RECAPTCHA_SITE_KEY;

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useImperativeHandle(ref, () => ({
    reset() {
      if (widgetIdRef.current !== undefined) {
        window.grecaptcha.reset(widgetIdRef.current);
      }
    },
  }), []);

  useEffect(() => {
    let cancelled = false;

    if (!siteKey) {
      onLoadStatusChange('error');
      return undefined;
    }

    loadRecaptcha()
      .then((grecaptcha) => {
        if (cancelled || !containerRef.current) return;
        widgetIdRef.current = grecaptcha.render(containerRef.current, {
          sitekey: siteKey,
          callback: (token) => onChangeRef.current(token),
          'expired-callback': () => onChangeRef.current(''),
          'error-callback': () => onChangeRef.current(''),
        });
        onLoadStatusChange('ready');
      })
      .catch(() => {
        if (cancelled) return;
        onChangeRef.current('');
        setLoadError(true);
        onLoadStatusChange('error');
      });

    return () => {
      cancelled = true;
      if (widgetIdRef.current !== undefined) {
        window.grecaptcha?.reset(widgetIdRef.current);
        widgetIdRef.current = undefined;
      }
    };
  }, [attempt, onLoadStatusChange, siteKey]);

  function retry() {
    setLoadError(false);
    onLoadStatusChange('loading');
    setAttempt((current) => current + 1);
  }

  return (
    <div style={{ marginBottom: '16px' }}>
      <div key={attempt} ref={containerRef} />
      {!siteKey ? (
        <p role="alert">reCAPTCHA is not configured. Please contact support.</p>
      ) : loadError && (
        <div role="alert">
          <p>Unable to load reCAPTCHA. Please try again.</p>
          <button type="button" onClick={retry}>Retry reCAPTCHA</button>
        </div>
      )}
    </div>
  );
});

export default Recaptcha;
