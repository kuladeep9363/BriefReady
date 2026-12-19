import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import AuthPageFrame from './AuthPageFrame';

export default function Signup() {
  const { signUp, googleLogin } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSignup(e) {
    e.preventDefault();

    setLoading(true);
    setError("");

    const { error } = await signUp(email, password);

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    navigate("/dashboard");
  }

  return <AuthPageFrame title="Create an account" description="Start a workspace for your project briefs."
    footer={<>Already have an account? <Link to="/login">Log in</Link></>}>
    <form className="auth-form" onSubmit={handleSignup}>
      <label>Email
        <input type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} required />
      </label>
      <label>Password
        <input type="password" placeholder="Create a password" value={password} onChange={e => setPassword(e.target.value)} required />
      </label>
      {error && <p className="auth-error" role="alert">{error}</p>}
      <button className="auth-submit" disabled={loading}>{loading ? "Creating..." : "Create account"}</button>
    </form>
	<div className="auth-divider">or</div>

	<button
	  className="auth-google"
	  type="button"
	  onClick={async () => {
	    await googleLogin();
	  }}
	>
  Continue with Google
</button>
  </AuthPageFrame>;
}
