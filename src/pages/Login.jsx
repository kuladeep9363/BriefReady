import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import AuthPageFrame from './AuthPageFrame';

export default function Login() {

  const { login, googleLogin } = useAuth();
  const navigate = useNavigate();

  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");

  const [error,setError]=useState("");
  const [loading,setLoading]=useState(false);


  async function handleLogin(e){

    e.preventDefault();

    setLoading(true);
    setError("");

    const {error}=await login(email,password);


    if(error){
      setError(error.message);
      setLoading(false);
      return;
    }


    navigate("/dashboard");

  }


  return <AuthPageFrame title="Welcome back" description="Log in to your BriefReady workspace."
    footer={<>New here? <Link to="/signup">Create an account</Link></>}>
    <form className="auth-form" onSubmit={handleLogin}>
      <label>Email
        <input type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} required />
      </label>
      <label>Password
        <input type="password" placeholder="Enter your password" value={password} onChange={e => setPassword(e.target.value)} required />
      </label>
      {error && <p className="auth-error" role="alert">{error}</p>}
      <button className="auth-submit" disabled={loading}>{loading ? "Logging in..." : "Log in"}</button>
    </form>
    <div className="auth-divider">or</div>
    <button className="auth-google" type="button" onClick={async () => { await googleLogin(); }}>
      Continue with Google
    </button>
  </AuthPageFrame>;

}
