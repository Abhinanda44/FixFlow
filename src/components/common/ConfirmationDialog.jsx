import Modal from "./Modal.jsx";
import Button from "./Button.jsx";
import "./ConfirmationDialog.css";
export default function ConfirmationDialog({
  open,
  onCancel,
  onConfirm,
  title = "Are you sure?",
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  danger = false,
}) {
  return (
    <Modal open={open} onClose={onCancel} title={title}>
      <div className="confirmation-body">
        <p>{message}</p>
        <div className="confirmation-actions">
          <Button variant="secondary" onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button variant={danger ? "danger" : "primary"} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
