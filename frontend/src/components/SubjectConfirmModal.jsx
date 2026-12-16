import { AlertTriangle, LoaderCircle, X } from "lucide-react";

function SubjectConfirmModal({
  subject,
  error,
  loading,
  onCancel,
  onConfirm,
}) {
  return (
    <div
      className="subject-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !loading) onCancel();
      }}
    >
      <section
        className="subject-modal subject-confirm-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="subject-delete-title"
      >
        <div className="subject-modal-header">
          <div className="subject-modal-heading">
            <div className="subject-modal-icon subject-delete-icon">
              <AlertTriangle size={21} />
            </div>
            <div>
              <h2 id="subject-delete-title">Delete subject?</h2>
              <p>This action cannot be undone.</p>
            </div>
          </div>
          <button
            type="button"
            className="subject-modal-close"
            aria-label="Close dialog"
            onClick={onCancel}
            disabled={loading}
          >
            <X size={19} />
          </button>
        </div>

        <p className="subject-delete-copy">
          Delete <strong>{subject.name}</strong> ({subject.code})? This removes
          the subject from CourseHub.
        </p>

        {error && (
          <div className="subject-form-error" role="alert">
            {error}
          </div>
        )}

        <div className="subject-modal-actions">
          <button
            type="button"
            className="subject-secondary-btn"
            onClick={onCancel}
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="button"
            className="subject-danger-btn"
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? (
              <>
                <LoaderCircle className="subject-spinner" size={17} />
                Deleting...
              </>
            ) : (
              "Delete subject"
            )}
          </button>
        </div>
      </section>
    </div>
  );
}

export default SubjectConfirmModal;
