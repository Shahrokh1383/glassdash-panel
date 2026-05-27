import { useState } from 'react';

const SessionsSection = ({ tokens, onRevoke }) => {
  const [revokingId, setRevokingId] = useState(null);

  const handleRevoke = async (id) => {
    if (!window.confirm('Are you sure you want to revoke this session?')) return;
    setRevokingId(id);
    await onRevoke(id);
    setRevokingId(null);
  };

  const currentSession = tokens.find((t) => t.is_current);

  return (
    <div className="settings-section">
      <h4 className="settings-section-title">Active Sessions</h4>
      {tokens.length === 0 ? (
        <p className="text-muted">No active sessions found.</p>
      ) : (
        <div className="session-list">
          {tokens.map((token) => {
            const isCurrent = token.is_current;
            return (
              <div key={token.id} className={`session-item ${isCurrent ? 'current' : ''}`}>
                <div className="session-info">
                  <div className="session-icon">
                    <i className="fa-solid fa-laptop" />
                  </div>
                  <div className="session-details">
                    <span className="session-name">{token.name}</span>
                    <span className="session-meta">
                      Last used: {token.last_used_at ? new Date(token.last_used_at).toLocaleString() : 'N/A'}
                      {isCurrent ? ' • Current session' : ''}
                    </span>
                  </div>
                </div>
                {isCurrent ? (
                  <span className="session-status active">Active</span>
                ) : (
                  <button
                    className="btn-revoke"
                    onClick={() => handleRevoke(token.id)}
                    disabled={revokingId === token.id}
                  >
                    {revokingId === token.id ? 'Revoking...' : 'Revoke'}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default SessionsSection;