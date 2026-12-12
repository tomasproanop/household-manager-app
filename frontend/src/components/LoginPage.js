import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../App.css";
import { loginUser } from '../api';

function LoginPage({ setUser, fetchPointsSummary }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      console.log('Logging in with:', { username, password }); // test
      const response = await loginUser({ username, password });
      const userData = response.data;
      
      // store user in localStorage
      localStorage.setItem('user', JSON.stringify(userData));

      // update user state
      setUser(userData);

      // fetch points after login
      fetchPointsSummary(); 

      // redirect to tasks page
      navigate('/tasks');
    } catch (error) {
      console.error('Login error:', error); // test, for debugging
      alert(error.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div className="register-container">
      <div className="register-card">
        <h2>Log In</h2>
        <form onSubmit={handleLogin}>
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button type="submit">Log In</button>
        </form>
        <p>
          Du hast noch kein Konto? <Link to="/register">Registrieren</Link>
        </p>
      </div>
    </div>
  );
}

export default LoginPage;