import { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router';
import { useAuth } from '../contexts/AuthContext';
import Recaptcha from '../components/Recaptcha';

function RegistrationPage() {
  const { register, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  
  // Local state for form inputs
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [generalError, setGeneralError] = useState('');
  const [recaptchaToken, setRecaptchaToken] = useState('');
  const [recaptchaStatus, setRecaptchaStatus] = useState('loading');
  const recaptchaRef = useRef(null);

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/todos', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  // Handle input changes
  function handleInputChange(e) {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  }

  function handleRecaptchaChange(token) {
    setRecaptchaToken(token);
    if (token) {
      setErrors(prev => ({ ...prev, recaptcha: '' }));
    }
  }

  // Validate form
  function validateForm() {
    const newErrors = {};

    if (!formData.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    }

    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!isValidEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters long';
    } else if (!isStrongPassword(formData.password)) {
      newErrors.password = 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character';
    }

    const fullName = `${formData.firstName.trim()} ${formData.lastName.trim()}`.trim();
    if (fullName.length < 3 || fullName.length > 30) {
      newErrors.lastName = 'First and last name together must be 3-30 characters';
    }

    if (!recaptchaToken) {
      newErrors.recaptcha = 'Please complete the reCAPTCHA';
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    return newErrors;
  }

  // Email validation regex
  function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Password strength validation
  function isStrongPassword(password) {
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecial = /[^A-Za-z0-9]/.test(password);
    return hasUpperCase && hasLowerCase && hasNumber && hasSpecial;
  }

  // Handle form submission
  async function handleSubmit(e) {
    e.preventDefault();
    setGeneralError('');
    
    // Validate form
    const newErrors = validateForm();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsLoading(true);
    
    let result;
    try {
      result = await register(
        formData.firstName,
        formData.lastName,
        formData.email,
        formData.password,
        recaptchaToken
      );
    } finally {
      setRecaptchaToken('');
      setIsLoading(false);
      recaptchaRef.current?.reset();
    }

    if (!result.success) {
      setGeneralError(result.error || 'Registration failed. Please try again.');
    }
    // Note: If successful, the useEffect hook will handle the redirect automatically
  }

  return (
    <div className="registration-container">
      <h2>Create Your Account</h2>
      
      {generalError && (
        <div className="error-message" style={{ 
          color: '#d32f2f', 
          backgroundColor: '#ffebee',
          padding: '12px',
          borderRadius: '4px',
          marginBottom: '16px',
          border: '1px solid #ef5350'
        }}>
          {generalError}
        </div>
      )}
      
      <form onSubmit={handleSubmit}>
        {/* First Name Field */}
        <div className="form-group" style={{ marginBottom: '16px' }}>
          <label htmlFor="firstName">First Name:</label>
          <input
            id="firstName"
            type="text"
            name="firstName"
            value={formData.firstName}
            onChange={handleInputChange}
            placeholder="Enter your first name"
            style={{
              width: '100%',
              padding: '8px',
              marginTop: '4px',
              borderRadius: '4px',
              border: errors.firstName ? '2px solid #d32f2f' : '1px solid #ccc',
              fontSize: '14px'
            }}
          />
          {errors.firstName && (
            <p style={{ color: '#d32f2f', fontSize: '12px', marginTop: '4px' }}>
              {errors.firstName}
            </p>
          )}
        </div>

        {/* Last Name Field */}
        <div className="form-group" style={{ marginBottom: '16px' }}>
          <label htmlFor="lastName">Last Name:</label>
          <input
            id="lastName"
            type="text"
            name="lastName"
            value={formData.lastName}
            onChange={handleInputChange}
            placeholder="Enter your last name"
            style={{
              width: '100%',
              padding: '8px',
              marginTop: '4px',
              borderRadius: '4px',
              border: errors.lastName ? '2px solid #d32f2f' : '1px solid #ccc',
              fontSize: '14px'
            }}
          />
          {errors.lastName && (
            <p style={{ color: '#d32f2f', fontSize: '12px', marginTop: '4px' }}>
              {errors.lastName}
            </p>
          )}
        </div>

        {/* Email Field */}
        <div className="form-group" style={{ marginBottom: '16px' }}>
          <label htmlFor="email">Email Address:</label>
          <input
            id="email"
            type="email"
            name="email"
            value={formData.email}
            onChange={handleInputChange}
            placeholder="Enter your email"
            style={{
              width: '100%',
              padding: '8px',
              marginTop: '4px',
              borderRadius: '4px',
              border: errors.email ? '2px solid #d32f2f' : '1px solid #ccc',
              fontSize: '14px'
            }}
          />
          {errors.email && (
            <p style={{ color: '#d32f2f', fontSize: '12px', marginTop: '4px' }}>
              {errors.email}
            </p>
          )}
        </div>

        {/* Password Field */}
        <div className="form-group" style={{ marginBottom: '16px' }}>
          <label htmlFor="password">Password:</label>
          <input
            id="password"
            type="password"
            name="password"
            value={formData.password}
            onChange={handleInputChange}
            placeholder="Enter a strong password"
            style={{
              width: '100%',
              padding: '8px',
              marginTop: '4px',
              borderRadius: '4px',
              border: errors.password ? '2px solid #d32f2f' : '1px solid #ccc',
              fontSize: '14px'
            }}
          />
          {errors.password && (
            <p style={{ color: '#d32f2f', fontSize: '12px', marginTop: '4px' }}>
              {errors.password}
            </p>
          )}
          <p style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
            Password requirements: At least 8 characters, 1 uppercase, 1 lowercase, 1 number, 1 special character
          </p>
        </div>

        {/* Confirm Password Field */}
        <div className="form-group" style={{ marginBottom: '24px' }}>
          <label htmlFor="confirmPassword">Confirm Password:</label>
          <input
            id="confirmPassword"
            type="password"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleInputChange}
            placeholder="Re-enter your password"
            style={{
              width: '100%',
              padding: '8px',
              marginTop: '4px',
              borderRadius: '4px',
              border: errors.confirmPassword ? '2px solid #d32f2f' : '1px solid #ccc',
              fontSize: '14px'
            }}
          />
          {errors.confirmPassword && (
            <p style={{ color: '#d32f2f', fontSize: '12px', marginTop: '4px' }}>
              {errors.confirmPassword}
            </p>
          )}
        </div>

        <Recaptcha ref={recaptchaRef} onChange={handleRecaptchaChange} onLoadStatusChange={setRecaptchaStatus} />
        {errors.recaptcha && recaptchaStatus === 'ready' && (
          <p style={{ color: '#d32f2f', fontSize: '12px', marginBottom: '16px' }}>
            {errors.recaptcha}
          </p>
        )}

        {/* Submit Button */}
        <button 
          type="submit"
          disabled={isLoading}
          style={{
            width: '100%',
            padding: '10px',
            backgroundColor: isLoading ? '#ccc' : '#1976d2',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            fontSize: '16px',
            fontWeight: 'bold',
            cursor: isLoading ? 'not-allowed' : 'pointer',
            transition: 'background-color 0.3s ease'
          }}
          onMouseEnter={(e) => !isLoading && (e.target.style.backgroundColor = '#1565c0')}
          onMouseLeave={(e) => !isLoading && (e.target.style.backgroundColor = '#1976d2')}
        >
          {isLoading ? 'Creating Account...' : 'Create Account'}
        </button>
      </form>

      {/* Login Link */}
      <p style={{ marginTop: '16px', textAlign: 'center', fontSize: '14px' }}>
        Already have an account?{' '}
        <Link 
          to="/login"
          style={{ 
            color: '#1976d2', 
            textDecoration: 'none',
            fontWeight: 'bold'
          }}
        >
          Log in here
        </Link>
      </p>
    </div>
  );
}

export default RegistrationPage;
