import { formatCurrency } from '../../utils/formatters';
import { AlertTriangleIcon } from '../Icons';
import Modal from '../Modal';

export default function DuplicateCustomerModal({
  open,
  existingCustomer,
  enteredDetails,
  busy,
  onUseExisting,
  onUseEntered,
  onCancel,
}) {
  if (!open || !existingCustomer) return null;

  return (
    <Modal
      open={open}
      onClose={onCancel}
      title="⚠️ हा नंबर आधीच सेव्ह आहे (Existing Customer)"
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={busy}>
            रद्द करा (Cancel)
          </button>
          <button type="button" className="btn btn-warning" onClick={onUseEntered} disabled={busy}>
            नाही, माझी नवीन माहिती सेव्ह करा
          </button>
          <button type="button" className="btn btn-primary" onClick={onUseExisting} disabled={busy}>
            होय, जुनी माहिती वापरा
          </button>
        </>
      }
    >
      <div className="alert alert-warning" style={{ marginBottom: 14 }}>
        <AlertTriangleIcon size={20} />
        <div>
          <strong>हा मोबाईल नंबर ({existingCustomer.mobile}) आधीच डेटाबेसमध्ये आहे.</strong>
          <br />
          तुम्हाला या जुन्या ग्राहकाची माहिती वापरायची आहे का?
        </div>
      </div>

      <div className="shortage-options" style={{ gap: 12 }}>
        <div
          style={{
            border: '1px solid #bfdbfe',
            background: '#eff6ff',
            borderRadius: 8,
            padding: 12,
            fontSize: 13,
          }}
        >
          <div style={{ fontWeight: 700, color: '#1e40af', marginBottom: 6 }}>
            जुनी माहिती (Existing):
          </div>
          <div>
            <strong>नाव:</strong> {existingCustomer.name}
          </div>
          <div>
            <strong>मो.:</strong> {existingCustomer.mobile}
          </div>
          <div>
            <strong>पत्ता:</strong> {existingCustomer.address || '—'}
          </div>
          <div>
            <strong>बाकी रक्कम:</strong> {formatCurrency(existingCustomer.pendingBalance)}
          </div>
        </div>

        <div
          style={{
            border: '1px solid #fde68a',
            background: '#fffdf5',
            borderRadius: 8,
            padding: 12,
            fontSize: 13,
          }}
        >
          <div style={{ fontWeight: 700, color: '#92400e', marginBottom: 6 }}>
            तुम्ही भरलेली माहिती (New):
          </div>
          <div>
            <strong>नाव:</strong> {enteredDetails?.name || '—'}
          </div>
          <div>
            <strong>मो.:</strong> {existingCustomer.mobile}
          </div>
          <div>
            <strong>पत्ता:</strong> {enteredDetails?.address || '—'}
          </div>
          <div className="muted-sub" style={{ marginTop: 4 }}>
            (नंबर तोच राहील, फक्त ही नवीन माहिती अपडेट होईल.)
          </div>
        </div>
      </div>
    </Modal>
  );
}
