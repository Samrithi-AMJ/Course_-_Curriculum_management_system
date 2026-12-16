import { AlertTriangle, LoaderCircle, X } from "lucide-react";

function DepartmentConfirmModal({
  department,
  error,
  loading,
  onCancel,
  onConfirm,
}) {
  return (
    <div
      className="department-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !loading) onCancel();
      }}
    >
      <section
        className="department-modal department-confirm-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="department-delete-title"
      >
        <div className="department-modal-header">
          <div className="department-modal-heading">
            <div className="department-modal-icon department-delete-icon">
              <AlertTriangle size={21} />
            </div>
            <div>
              <h2 id="department-delete-title">Delete department?</h2>
              <p>This action cannot be undone.</p>
            </div>
          </div>
          <button
            type="button"
            className="department-modal-close"
            aria-label="Close dialog"
            onClick={onCancel}
            disabled={loading}
          >
            <X size={19} />
          </button>
        </div>

        <p className="department-delete-copy">
          Delete <strong>{department.name}</strong> ({department.code})? This
          removes the department from CourseHub.
        </p>

        {error && (
          <div className="department-form-error" role="alert">
            {error}
          </div>
        )}

        <div className="department-modal-actions">
          <button
            type="button"
            className="department-secondary-btn"
            onClick={onCancel}
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="button"
            className="department-danger-btn"
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? (
              <>
                <LoaderCircle className="department-spinner" size={17} />
                Deleting...
              </>
            ) : (
              "Delete department"
            )}
          </button>
        </div>
      </section>
    </div>
  );
}

export default DepartmentConfirmModal;
