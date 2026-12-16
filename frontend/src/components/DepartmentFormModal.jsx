import { useState } from "react";
import { Building2, LoaderCircle, X } from "lucide-react";

function DepartmentFormModal({ department, onClose, onSave }) {
  const [name, setName] = useState(department?.name || "");
  const [code, setCode] = useState(department?.code || "");
  const [description, setDescription] = useState(department?.description || "");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    const values = {
      name: name.trim(),
      code: code.trim().toUpperCase(),
      description: description.trim(),
    };

    if (!values.name || !values.code) {
      setError("Department name and code are required.");
      return;
    }

    setError("");
    setSaving(true);

    try {
      const result = await onSave(values);
      if (!result.success) {
        setError(result.message);
        setSaving(false);
      }
    } catch (saveError) {
      console.error("Department form submission failed:", saveError);
      setError("Unable to save the department. Please try again.");
      setSaving(false);
    }
  };

  return (
    <div
      className="department-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) onClose();
      }}
    >
      <section
        className="department-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="department-form-title"
      >
        <div className="department-modal-header">
          <div className="department-modal-heading">
            <div className="department-modal-icon">
              <Building2 size={21} />
            </div>
            <div>
              <h2 id="department-form-title">
                {department ? "Edit department" : "Add department"}
              </h2>
              <p>
                {department
                  ? "Update the department details below."
                  : "Add a new department to your academic structure."}
              </p>
            </div>
          </div>
          <button
            type="button"
            className="department-modal-close"
            aria-label="Close dialog"
            onClick={onClose}
            disabled={saving}
          >
            <X size={19} />
          </button>
        </div>

        <form className="department-form" onSubmit={handleSubmit}>
          <label htmlFor="department-name">Department name</label>
          <input
            id="department-name"
            name="name"
            type="text"
            placeholder="e.g. Computer Science"
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={100}
            autoFocus
            required
            disabled={saving}
          />

          <label htmlFor="department-code">Department code</label>
          <input
            id="department-code"
            name="code"
            type="text"
            placeholder="e.g. CSE"
            value={code}
            onChange={(event) => setCode(event.target.value.toUpperCase())}
            maxLength={20}
            required
            disabled={saving}
          />

          <label htmlFor="department-description">
            Description <span>(optional)</span>
          </label>
          <textarea
            id="department-description"
            name="description"
            placeholder="Briefly describe this department"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={4}
            maxLength={500}
            disabled={saving}
          />

          {error && (
            <div className="department-form-error" role="alert">
              {error}
            </div>
          )}

          <div className="department-modal-actions">
            <button
              type="button"
              className="department-secondary-btn"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="department-primary-btn"
              disabled={saving}
            >
              {saving ? (
                <>
                  <LoaderCircle className="department-spinner" size={17} />
                  Saving...
                </>
              ) : department ? (
                "Save changes"
              ) : (
                "Create department"
              )}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default DepartmentFormModal;
