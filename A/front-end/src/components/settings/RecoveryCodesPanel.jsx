import { useState, useEffect } from 'react';

const RecoveryCodesPanel = ({ codes, onDismiss }) => {
  const [secondsLeft, setSecondsLeft] = useState(60);

  useEffect(() => {
    if (secondsLeft <= 0) {
      onDismiss();
      return;
    }
    const timer = setTimeout(() => setSecondsLeft(secondsLeft - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft, onDismiss]);

  return (
    <div className="recovery-codes-panel bg-light border border-warning rounded p-4 mb-4">
      <h5 className="text-warning">
        <i className="fa-solid fa-key me-2" />
        Recovery Codes – Save Them Now
      </h5>
      <p className="small text-muted">
        These codes can be used <strong>instead of your authenticator app</strong> if you lose access.
        Each code works only once. They will <strong>disappear in {secondsLeft} seconds</strong>.
      </p>
      <div className="row">
        {codes.map((code, idx) => (
          <div key={idx} className="col-6 col-md-3 mb-2">
            <code className="bg-white border p-2 d-block text-center">{code}</code>
          </div>
        ))}
      </div>
      <div className="d-flex justify-content-between align-items-center mt-3">
        <small className="text-danger">These codes will never be shown again.</small>
        <button className="btn btn-warning" onClick={onDismiss}>
          I have saved them
        </button>
      </div>
    </div>
  );
};

export default RecoveryCodesPanel;