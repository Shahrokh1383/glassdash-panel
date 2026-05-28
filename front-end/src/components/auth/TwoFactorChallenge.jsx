import { useState } from "react";

const TwoFactorChallenge = ({ onSubmit, loading, error }) => {
  const [code, setCode] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (code.trim()) onSubmit(code.trim());
  };

  return (
    <div className="two-factor-challenge">
      <p className="text-muted mb-3">
        Enter the 6‑digit code from your authenticator app, or use a recovery code.
      </p>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="twoFactorCode">Verification Code</label>
          <input
            type="text"
            id="twoFactorCode"
            className="form-control-glass"
            placeholder="6‑digit code or recovery code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            required
            autoFocus
          />
        </div>
        {error && <div className="text-danger small mb-2">{error}</div>}
        <button
          type="submit"
          className="btn-auth btn-primary-auth w-100"
          disabled={loading || !code.trim()}
        >
          {loading ? "Verifying..." : "Verify"}
        </button>
      </form>
    </div>
  );
};

export default TwoFactorChallenge;