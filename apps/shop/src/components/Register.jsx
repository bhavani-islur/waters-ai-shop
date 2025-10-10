import React, { useState } from 'react';

import { useAuth } from '../context/AuthContext';

import './Login.css';


const Register = ({ onSwitchToLogin }) => {

const [formData, setFormData] = useState({

username: '',

email: '',

password: '',

confirmPassword: '',

firstName: '',

lastName: '',

});


const { register, loading, error } = useAuth();


const handleChange = (e) => {

setFormData({

...formData,

[e.target.name]: e.target.value,
});

};


const handleSubmit = async (e) => {

e.preventDefault();


// Validation

if (formData.password !== formData.confirmPassword) {

alert('Passwords do not match');

return;

}


if (formData.password.length < 6) {

alert('Password must be at least 6 characters');

return;

}


const result = await register({

username: formData.username,

email: formData.email,

password: formData.password,

firstName: formData.firstName,

lastName: formData.lastName,

});


if (result.success) {

console.log('Registration successful!');

}

};


return (

<div className="login-container">

<div className="login-card">

<h2>Create Account</h2>

<p className="login-subtitle">Join Waters AI Shop</p>


{error && <div className="error-message">{error}</div>}


<form onSubmit={handleSubmit} className="login-form">

<div className="form-row">

<div className="form-group">

<label htmlFor="firstName">First Name:</label>

<input type="text"

id="firstName"

name="firstName"

value={formData.firstName}

onChange={handleChange}

required

disabled={loading}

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

disabled={loading}

/>

</div>

</div>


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

<label htmlFor="email">Email:</label>

<input

type="email"

id="email"

name="email"

value={formData.email}

onChange={handleChange}

required

disabled={loading}

/>

</div>


<div className="form-group">

<label htmlFor="password">Password:</label>

<input

type="password"

id="password"

name="password"

value={formData.password}

onChange={handleChange}

required

disabled={loading}

minLength={6}

/>

</div>


<div className="form-group">

<label htmlFor="confirmPassword">Confirm Password:</label>

<input

type="password"

id="confirmPassword"

name="confirmPassword"

value={formData.confirmPassword}

onChange={handleChange}

required

disabled={loading}

/>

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

disabled={loading}

>

Sign In

</button>

</div>

</div>

</div>

);

};


export default Register;