import { useState } from 'react';
import { formatQty } from '../utils/formatters';
import { AlertTriangleIcon } from './Icons';
import Modal from './Modal';

function buildDefaultChoices(shortageItems) {
  const defaults = {};
  (shortageItems || []).forEach((item) => {
    defaults[item.productId] = 'ALLOW_NEGATIVE';
  });
  return defaults;
}

export default function StockShortageModal({ open, shortageItems, onCancel, onConfirm, submitting }) {
  const [choices, setChoices] = useState(() => buildDefaultChoices(shortageItems));

  const setAll = (action) => {
    const next = {};
    shortageItems.forEach((item) => {
      next[item.productId] = action;
    });
    setChoices(next);
  };

  return (
    <Modal
      open={open}
      onClose={onCancel}
      wide
      title="⚠️ स्टॉक कमी आहे — कृपया निवडा (Stock Warning)"
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={submitting}>
            रद्द करा / प्रमाण बदला (Cancel)
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={submitting}
            onClick={() => onConfirm(choices)}
          >
            {submitting ? 'सेव्ह होत आहे...' : 'होय, बिल सेव्ह करा (Confirm & Save Bill)'}
          </button>
        </>
      }
    >
      <div className="alert alert-warning" style={{ marginBottom: 14 }}>
        <AlertTriangleIcon size={20} />
        <div>
          <strong>महत्त्वाची सूचना (दुकानदारासाठी):</strong> खालील वस्तूंचा उपलब्ध साठा ग्राहकाच्या
          मागणीपेक्षा कमी आहे. कृपया प्रत्येक वस्तूसाठी डेटाबेसमध्ये <strong>ऋण संख्या (Negative Value)</strong>{' '}
          ठेवायची की <strong>0 (शून्य)</strong> सेव्ह करायचे ते निवडा.
        </div>
      </div>

      {shortageItems.length > 1 && (
        <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-sm btn-secondary"
            onClick={() => setAll('ALLOW_NEGATIVE')}
          >
            सर्वांसाठी ऋण मूल्य ठेवा (All Negative)
          </button>
          <button
            type="button"
            className="btn btn-sm btn-secondary"
            onClick={() => setAll('CLAMP_ZERO')}
          >
            सर्वांसाठी 0 ठेवा (All Zero)
          </button>
        </div>
      )}

      {shortageItems.map((item) => {
        const selected = choices[item.productId] || 'ALLOW_NEGATIVE';
        return (
          <div key={item.productId} className="shortage-item-card">
            <div style={{ fontWeight: 700, fontSize: 14 }}>{item.productName}</div>
            <div className="shortage-stats">
              <span>
                उपलब्ध साठा: <strong>{formatQty(item.availableQty)} {item.unit}</strong>
              </span>
              <span>
                मागणी: <strong>{formatQty(item.requestedQty)} {item.unit}</strong>
              </span>
              <span style={{ color: '#b91c1c' }}>
                फरक: <strong>{formatQty(item.negativeResult)} {item.unit}</strong>
              </span>
            </div>

            <div className="shortage-options">
              <button
                type="button"
                className={`choice-card ${selected === 'ALLOW_NEGATIVE' ? 'selected-negative' : ''}`}
                onClick={() => setChoices((prev) => ({ ...prev, [item.productId]: 'ALLOW_NEGATIVE' }))}
              >
                <div className="choice-title">
                  ऋण मूल्य ठेवा ({formatQty(item.negativeResult)})
                </div>
                <div className="choice-desc">
                  डेटाबेसमध्ये <strong>{formatQty(item.negativeResult)}</strong> सेव्ह होईल, जेणेकरून किती माल मागवायचा हे कळेल.
                </div>
              </button>

              <button
                type="button"
                className={`choice-card ${selected === 'CLAMP_ZERO' ? 'selected-zero' : ''}`}
                onClick={() => setChoices((prev) => ({ ...prev, [item.productId]: 'CLAMP_ZERO' }))}
              >
                <div className="choice-title">0 ठेवा (Store Zero)</div>
                <div className="choice-desc">
                  डेटाबेसमध्ये उपलब्ध साठा <strong>0 {item.unit}</strong> म्हणून सेव्ह होईल.
                </div>
              </button>
            </div>
          </div>
        );
      })}
    </Modal>
  );
}
