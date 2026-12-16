import { AlertTriangle, LoaderCircle, X } from "lucide-react";

function SemesterConfirmModal({
  semester,
  error,
  loading,
  onCancel,
  onConfirm,
}) {
  return (
    <div
      className="semester-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !loading) onCancel();
      }}
    >
      <section
        className="semester-modal semester-confirm-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="semester-delete-title"
      >
        <div className="semester-modal-header">
          <div className="semester-modal-heading">
            <div className="semester-modal-icon semester-delete-icon">
              <AlertTriangle size={21} />
            </div>
            <div>
              <h2 id="semester-delete-title">Delete semester?</h2>
              <p>This action cannot be undone.</p>
            </div>
          </div>
          <button
            type="button"
            className="semester-modal-close"
            aria-label="Close dialog"
            onClick={onCancel}
            disabled={loading}
          >
            <X size={19} />
          </button>
        </div>

        <p className="semester-delete-copy">
          Delete <strong>{semester.name}</strong> (Semester{" "}
          {semester.semesterNumber})? This removes the semester from CourseHub.
        </p>

        {error && (
          <div className="semester-form-error" role="alert">
            {error}
          </div>
        )}

        <div className="semester-modal-actions">
          <button
            type="button"
            className="semester-secondary-btn"
            onClick={onCancel}
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="button"
            className="semester-danger-btn"
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? (
              <>
                <LoaderCircle className="semester-spinner" size={17} />
                Deleting...
              </>
            ) : (
              "Delete semester"
            )}
          </button>
        </div>
      </section>
    </div>
  );
}

export default SemesterConfirmModal;
