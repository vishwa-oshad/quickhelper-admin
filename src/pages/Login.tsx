import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase/firebaseConfig";
import { useState } from "react";
const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const login = async () => {
    try {
      setLoading(true);
      setError("");
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        .login-page {
          min-height: 100svh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(135deg, #174781 0%, #0f3360 40%, #1a2840 100%);
          font-family: 'Inter', system-ui, sans-serif;
          padding: 24px;
          position: relative;
          overflow: hidden;
        }

        /* Decorative background orbs */
        .login-page::before,
        .login-page::after {
          content: '';
          position: absolute;
          border-radius: 50%;
          pointer-events: none;
        }
        .login-page::before {
          width: 480px;
          height: 480px;
          top: -120px;
          right: -100px;
          background: rgba(51, 135, 209, 0.18);
          filter: blur(60px);
        }
        .login-page::after {
          width: 320px;
          height: 320px;
          bottom: -80px;
          left: -60px;
          background: rgba(235, 128, 43, 0.14);
          filter: blur(50px);
        }

        .login-card {
          background: #ffffff;
          border-radius: 20px;
          padding: 44px 40px;
          width: 100%;
          max-width: 420px;
          box-shadow:
            0 24px 64px rgba(23, 71, 129, 0.28),
            0 8px 24px rgba(23, 71, 129, 0.16);
          position: relative;
          z-index: 1;
        }

        /* Brand header */
        .login-brand {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 32px;
        }

        .login-brand-dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background: #EB802B;
          box-shadow: 0 0 10px rgba(235, 128, 43, 0.6);
          flex-shrink: 0;
        }

        .login-brand-name {
          font-size: 18px;
          font-weight: 700;
          color: #174781;
          letter-spacing: -0.3px;
        }

        .login-title {
          font-size: 26px;
          font-weight: 700;
          color: #1a2840;
          letter-spacing: -0.5px;
          margin-bottom: 6px;
        }

        .login-subtitle {
          font-size: 14px;
          color: #6b7f96;
          margin-bottom: 32px;
        }

        /* Form fields */
        .login-field {
          margin-bottom: 16px;
        }

        .login-label {
          display: block;
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: #4d6178;
          margin-bottom: 7px;
        }

        .login-input {
          width: 100%;
          padding: 12px 14px;
          font-family: 'Inter', sans-serif;
          font-size: 14px;
          color: #1a2840;
          background: #f4f7fb;
          border: 1.5px solid #dde5f0;
          border-radius: 10px;
          outline: none;
          transition: border-color 0.15s, box-shadow 0.15s, background 0.15s;
        }

        .login-input::placeholder { color: #8fa3ba; }

        .login-input:focus {
          border-color: #3387D1;
          background: #ffffff;
          box-shadow: 0 0 0 3px rgba(51, 135, 209, 0.14);
        }

        /* Error */
        .login-error {
          display: flex;
          align-items: flex-start;
          gap: 8px;
          background: rgba(220, 53, 69, 0.07);
          border: 1px solid rgba(220, 53, 69, 0.25);
          border-radius: 8px;
          padding: 10px 14px;
          margin-bottom: 16px;
          font-size: 13px;
          color: #c0392b;
          line-height: 1.4;
        }

        /* Submit button */
        .login-btn {
          width: 100%;
          margin-top: 8px;
          padding: 13px 20px;
          font-family: 'Inter', sans-serif;
          font-size: 15px;
          font-weight: 600;
          color: #ffffff;
          background: #EB802B;
          border: none;
          border-radius: 10px;
          cursor: pointer;
          transition: background 0.15s, transform 0.1s, box-shadow 0.15s;
          box-shadow: 0 4px 14px rgba(235, 128, 43, 0.35);
          letter-spacing: 0.01em;
        }

        .login-btn:hover:not(:disabled) {
          background: #EF8E3A;
          transform: translateY(-1px);
          box-shadow: 0 6px 20px rgba(235, 128, 43, 0.45);
        }

        .login-btn:active:not(:disabled) {
          transform: translateY(0);
        }

        .login-btn:disabled {
          opacity: 0.65;
          cursor: not-allowed;
          transform: none;
        }

        /* Loading spinner in button */
        .btn-spinner {
          display: inline-block;
          width: 14px;
          height: 14px;
          border: 2px solid rgba(255,255,255,0.4);
          border-top-color: #ffffff;
          border-radius: 50%;
          animation: spin 0.65s linear infinite;
          vertical-align: -2px;
          margin-right: 6px;
        }

        @keyframes spin { to { transform: rotate(360deg); } }

        /* Footer note */
        .login-footer {
          margin-top: 24px;
          text-align: center;
          font-size: 12px;
          color: #8fa3ba;
        }
      `}</style>

      <div className="login-page">
        <div className="login-card">
         <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '24px' }}>
            <img 
              src="./src/assets/hero.png" 
              alt="Quick Helper Logo" 
              style={{ width: '200px', height: '80px', borderRadius: '1px' }}
            />
          </div>
           <div className="login-brand">
            <div className="login-brand-dot" />

            <span className="login-brand-name">Admin</span>
          </div>

          <h1 className="login-title">Welcome back</h1>
          <p className="login-subtitle">Sign in to your admin account</p>

          {error && <div className="login-error">{error}</div>}

          <div className="login-field">
            <label className="login-label" htmlFor="email">Email address</label>
            <input
              id="email"
              className="login-input"
              type="email"
              placeholder="admin@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
          </div>

          <div className="login-field">
            <label className="login-label" htmlFor="password">Password</label>
            <input
              id="password"
              className="login-input"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              onKeyDown={(e) => e.key === 'Enter' && login()}
            />
          </div>

          <button className="login-btn" onClick={login} disabled={loading}>
            {loading && <span className="btn-spinner" />}
            {loading ? "Signing in…" : "Sign in"}
          </button>

          <p className="login-footer">Quick Helper Admin Panel · {new Date().getFullYear()}</p>
        </div>
      </div>
    </>
  );
};

export default Login;