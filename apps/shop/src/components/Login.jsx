import React, { useState } from 'react';

import { useAuth } from '../context/AuthContext';

import './Login.css';


const Login = ({ onSwitchToRegister }) => {

const [formData, setFormData] = useState({

username: '',

password: '',

});

const [showPassword, setShowPassword] = useState(false);


const { login, loading, error } = useAuth();


const handleChange = (e) => {

setFormData({

...formData,

[e.target.name]: e.target.value,

});

};


const handleSubmit = async (e) => {

e.preventDefault();


if (!formData.username || !formData.password) {

return;

}


const result = await login(formData);

if (result.success) {

console.log('Login successful!');

// Redirect will be handled by App component

}

};


// Quick login for testing

const handleQuickLogin = async (credentials) => {

await login(credentials);

};


return (

<div className="login-container">

<div className="login-card">

<h5>

<sub>Powered by Waters AI</sub>

</h5>

<h2>Welcome to Waters AppStore</h2>

<p className="login-subtitle">Sign in to your account</p>


{error && <div className="error-message">{error}</div>}


<form onSubmit={handleSubmit} className="login-form">

<div className="form-group">

<label htmlFor="username">Username:</label>

<input

type="text"

id="username"

name="username"

value={formData.username}

onChange={handleChange}

required

disabled={loading}

/>

</div>


<div className="form-group">

<label htmlFor="password">Password:</label>

<div className="password-input">

<input

type={showPassword ? 'text' : 'password'}

id="password"

name="password"

value={formData.password}

onChange={handleChange}

required

disabled={loading}

/>

<button

type="button"

className="password-toggle"

onClick={() => setShowPassword(!showPassword)}

disabled={loading}
>

{showPassword ? '👁️' : '👁️‍🗨️'}

</button>

</div>

</div>


<button type="submit" className="login-btn" disabled={loading}>

{loading ? 'Signing in...' : 'Sign In'}

</button>

</form>


<div className="quick-login">

<p>Quick login for testing:</p>

<button

onClick={() =>

handleQuickLogin({ username: 'admin', password: 'admin123' })

}

className="quick-login-btn admin"

disabled={loading}

>

Login as Admin

</button>

<button

onClick={() =>

handleQuickLogin({ username: 'user1', password: 'password123' })

}

className="quick-login-btn user"

disabled={loading}

>

Login as User

</button>

</div>


<div className="auth-switch">

<p>Don't have an account?</p>

<button

type="button"

className="switch-btn"

onClick={onSwitchToRegister}

disabled={loading}

>

Create Account

</button>

</div>

</div>

</div>

);

};


export default Login;