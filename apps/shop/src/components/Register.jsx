import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import './Login.css';

const Requirement = ({ met, text }) => (
  <div className={`password-requirement ${met ? 'met' : 'unmet'}`}>
    <span className="requirement-icon">{met ? '✓' : '○'}</span>
    <span className="requirement-text">{text}</span>
  </div>
);

const Register = ({ onSwitchToLogin }) => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [showEmailRules, setShowEmailRules] = useState(false);
  const [showPasswordRules, setShowPasswordRules] = useState(false);

  const [formError, setFormError] = useState('');

  const { register, loading, error } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const TILES_PATH = '/';

  // PASSWORD RULES
  const getPasswordRequirements = (password) => {
    password = (password || '').trim();
    return {
      minLength: /.{8,}/.test(password),
      hasUppercase: /[A-Z]/.test(password),
      hasLowercase: /[a-z]/.test(password),
      hasNumber: /[0-9]/.test(password),
      hasSpecial: /[!@#$%^&*]/.test(password),
    };
  };

  const validatePassword = (password) => {
    const req = getPasswordRequirements(password);
    return Object.values(req).every(Boolean);
  };

  // EMAIL RULES
  const getEmailRequirements = (email) => {
    email = (email || '').trim();
    return {
      hasAt: email.includes('@'),
      noSpaces: !/\s/.test(email),
      hasDomainDot: /@.+\..+/.test(email),
      noConsecutiveDots: !/\.\./.test(email),
      validDomainLabels: /^[^\s@]+@([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}$/.test(email),
    };
  };

  const validateEmail = (email) => {
    const req = getEmailRequirements(email);
    return Object.values(req).every(Boolean);
  };

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
    setFormError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    const emailValid = validateEmail(formData.email);
    const passwordValid = validatePassword(formData.password);

    if (!emailValid) setShowEmailRules(true);
    if (!passwordValid) setShowPasswordRules(true);

    if (!emailValid) {
      setFormError('Please enter a valid email address.');
      return;
    }

    if (!passwordValid) {
      setFormError('Please meet all password requirements.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setFormError('Passwords do not match ❌');
      return;
    }

    const result = await register({
      username: formData.username,
      email: formData.email,
      password: formData.password,
      firstName: formData.firstName,
      lastName: formData.lastName,
    });

    if (result?.success) {
      const redirectTo = location.state?.from?.pathname || TILES_PATH;
      navigate(redirectTo, { replace: true });
    }
  };

  const emailReq = getEmailRequirements(formData.email);
  const pwdReq = getPasswordRequirements(formData.password);

  return (
    <div className="login-container">
      <div className="login-card">
        <h5>
          <sub>Powered by Waters AI</sub>
        </h5>
        <h2>Join Waters AppStore</h2>
        <p className="login-subtitle">Create your account</p>

        {error && <div className="error-message">{error}</div>}
        {formError && <div className="error-message">{formError}</div>}

        <form onSubmit={handleSubmit} className="login-form">

          {/* First & Last Name */}
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="firstName">First Name:</label>
              <input
                type="text"
                id="firstName"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="lastName">Last Name:</label>
              <input
                type="text"
                id="lastName"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          {/* Username */}
          <div className="form-group">
            <label htmlFor="username">Username:</label>
            <input
              type="text"
              id="username"
              name="username"
              value={formData.username}
              onChange={handleChange}
              required
            />
          </div>

          {/* Email */}
          <div className="form-group">
            <label htmlFor="email">Email:</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              onFocus={() => setShowEmailRules(true)}
              onBlur={() => {
                setShowEmailRules(Boolean(formData.email) && !validateEmail(formData.email));
              }}
              required
            />
            {showEmailRules && (
              <div className="password-requirements">
                <Requirement met={emailReq.hasAt} text='Contains "@"' />
                <Requirement met={emailReq.hasDomainDot} text="Has a domain and TLD (example.com)" />
                <Requirement met={emailReq.noSpaces} text="No spaces" />
                <Requirement met={emailReq.noConsecutiveDots} text="No consecutive dots" />
                <Requirement
                  met={emailReq.validDomainLabels}
                  text="Valid domain format (letters/numbers/hyphens)"
                />
              </div>
            )}
          </div>

          {/* Password */}
          <div className="form-group">
            <label htmlFor="password">Password:</label>

            <div className="password-input">
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                onFocus={() => setShowPasswordRules(true)}
                onBlur={() => {
                  setShowPasswordRules(Boolean(formData.password) && !validatePassword(formData.password));
                }}
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? '👁️' : '👁️‍🗨️'}
              </button>
            </div>

            {showPasswordRules && (
              <div className="password-requirements">
                <Requirement met={pwdReq.minLength} text="At least 8 characters" />
                <Requirement met={pwdReq.hasUppercase} text="One uppercase letter (A–Z)" />
                <Requirement met={pwdReq.hasLowercase} text="One lowercase letter (a–z)" />
                <Requirement met={pwdReq.hasNumber} text="One number (0–9)" />
                <Requirement met={pwdReq.hasSpecial} text="One special character (!@#$%^&*)" />
              </div>
            )}
          </div>

          {/* Confirm Password */}
          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password:</label>
            <div className="password-input">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? '👁️' : '👁️‍🗨️'}
              </button>
            </div>
          </div>

          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <div className="auth-switch">
          <p>Already have an account?</p>
          <button
            type="button"
            className="switch-btn"
            onClick={onSwitchToLogin}
          >
            Sign In
          </button>
        </div>
      </div>
    </div>
  );
};

export default Register;
