import { useState } from 'react';
import Modal from '../shared/ui/Modal';

const SessionsSection = ({ tokens, onRevoke }) => {
  const [revokingId, setRevokingId] = useState(null);
  const [modalTokenId, setModalTokenId] = useState(null); // ID for modal confirmation

  const openRevokeModal = (id) => setModalTokenId(id);
  const closeRevokeModal = () => setModalTokenId(null);

  const handleConfirmRevoke = async () => {
    if (!modalTokenId) return;
    setRevokingId(modalTokenId);
    await onRevoke(modalTokenId);
    setRevokingId(null);
    closeRevokeModal();
  };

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
                    onClick={() => openRevokeModal(token.id)}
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

      {/* Revoke Confirmation Modal */}
      <Modal
        isOpen={modalTokenId !== null}
        onClose={closeRevokeModal}
        title="Revoke Session"
        footer={
          <>
            <button className="btn-glass" onClick={closeRevokeModal}>
              Cancel
            </button>
            <button
              className="btn-glass btn-danger"
              onClick={handleConfirmRevoke}
              disabled={!!revokingId}
            >
              {revokingId ? 'Revoking...' : 'Revoke'}
            </button>
          </>
        }
      >
        <p>Are you sure you want to revoke this session? The user will be logged out from that device.</p>
      </Modal>
    </div>
  );
};

export default SessionsSection;