import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  Building2,
  LoaderCircle,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import API from "../services/api";
import DepartmentConfirmModal from "../components/DepartmentConfirmModal";
import DepartmentFormModal from "../components/DepartmentFormModal";
import "../styles/Departments.css";

async function requestDepartments() {
  const response = await API.get("/departments");
  if (!Array.isArray(response.data.departments)) {
    throw new Error("The departments response was not in the expected format.");
  }
  return response.data.departments;
}

function getErrorMessage(error, fallback) {
  return error.response?.data?.message || error.message || fallback;
}

function Departments() {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [listError, setListError] = useState("");
  const [notice, setNotice] = useState(null);
  const [editingDepartment, setEditingDepartment] = useState(null);
  const [confirmingDepartment, setConfirmingDepartment] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const canManageDepartments = user.role === "admin";

  const loadDepartments = useCallback(async () => {
    setLoading(true);
    setListError("");

    try {
      setDepartments(await requestDepartments());
      return true;
    } catch (error) {
      console.error("Failed to fetch departments:", error);
      setListError(getErrorMessage(error, "Unable to load departments. Please try again."));
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;

    requestDepartments()
      .then((items) => {
        if (!ignore) setDepartments(items);
      })
      .catch((error) => {
        if (!ignore) {
          console.error("Failed to fetch departments:", error);
          setListError(
            getErrorMessage(error, "Unable to load departments. Please try again."),
          );
        }
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, []);

  const filteredDepartments = departments.filter((department) =>
    `${department.name} ${department.code}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  const handleSaveDepartment = async (values) => {
    try {
      const response = editingDepartment
        ? await API.put(`/departments/${editingDepartment._id}`, values)
        : await API.post("/departments", values);

      setEditingDepartment(null);
      setNotice({
        type: "success",
        message:
          response.data.message ||
          `Department ${editingDepartment ? "updated" : "created"} successfully.`,
      });
      await loadDepartments();
      return { success: true };
    } catch (error) {
      console.error("Failed to save department:", error);
      return {
        success: false,
        message: getErrorMessage(error, "Unable to save the department. Please try again."),
      };
    }
  };

  const handleDeleteDepartment = async () => {
    if (!confirmingDepartment) return;

    setDeleting(true);
    setDeleteError("");

    try {
      const response = await API.delete(
        `/departments/${confirmingDepartment._id}`,
      );
      setConfirmingDepartment(null);
      setNotice({
        type: "success",
        message: response.data.message || "Department deleted successfully.",
      });
      await loadDepartments();
    } catch (error) {
      console.error("Failed to delete department:", error);
      setDeleteError(getErrorMessage(error, "Unable to delete the department. Please try again."));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="departments-page">
      <div className="departments-header">
        <div>
          <span>ACADEMIC STRUCTURE</span>
          <h1>Departments</h1>
          <p>Manage and organize your academic departments.</p>
        </div>

        {canManageDepartments && (
          <button
            className="add-department-btn"
            onClick={() => setEditingDepartment(false)}
          >
            <Plus size={18} />
            Add Department
          </button>
        )}
      </div>

      {notice && (
        <div className={`department-notice ${notice.type}`} role="status">
          <span>{notice.message}</span>
          <button
            type="button"
            aria-label="Dismiss message"
            onClick={() => setNotice(null)}
          >
            ×
          </button>
        </div>
      )}

      <div className="department-summary">
        <div className="department-summary-icon">
          <Building2 size={23} />
        </div>
        <div>
          <span>Total Departments</span>
          <h2>{departments.length}</h2>
        </div>
      </div>

      <div className="department-table-card">
        <div className="department-table-header">
          <h3>All Departments</h3>

          <div className="department-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Search departments..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div className="department-state" role="status">
            <LoaderCircle className="department-spinner" size={22} />
            <span>Loading departments...</span>
          </div>
        ) : listError ? (
          <div className="department-state department-state-error" role="alert">
            <AlertCircle size={22} />
            <span>{listError}</span>
            <button type="button" onClick={loadDepartments}>
              Try again
            </button>
          </div>
        ) : (
          <div className="department-table-wrapper">
            <table className="department-table">
              <thead>
                <tr>
                  <th>Department Name</th>
                  <th>Code</th>
                  <th>Description</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredDepartments.map((department) => (
                  <tr key={department._id}>
                    <td className="department-name">{department.name}</td>
                    <td>
                      <span className="department-code">{department.code}</span>
                    </td>
                    <td>{department.description || "—"}</td>
                    <td>
                      <span
                        className={`department-status ${
                          department.isActive ? "active" : "inactive"
                        }`}
                      >
                        {department.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td>
                      <div className="department-actions">
                        {canManageDepartments && (
                          <>
                            <button
                              type="button"
                              aria-label={`Edit ${department.name}`}
                              title="Edit department"
                              onClick={() => setEditingDepartment(department)}
                            >
                              <Pencil size={16} />
                            </button>
                            <button
                              type="button"
                              aria-label={`Delete ${department.name}`}
                              title="Delete department"
                              onClick={() => {
                                setDeleteError("");
                                setConfirmingDepartment(department);
                              }}
                            >
                              <Trash2 size={16} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredDepartments.length === 0 && (
                  <tr>
                    <td colSpan="5" className="department-empty-cell">
                      <div className="department-empty-state">
                        <div className="department-empty-icon">
                          <Building2 size={24} />
                        </div>
                        <strong>
                          {departments.length === 0
                            ? "No departments yet"
                            : "No matching departments"}
                        </strong>
                        <span>
                          {departments.length === 0
                            ? "Create your first department to get started."
                            : "Try another search term."}
                        </span>
                        {departments.length === 0 && canManageDepartments && (
                          <button
                            type="button"
                            className="department-empty-action"
                            onClick={() => setEditingDepartment(false)}
                          >
                            <Plus size={16} />
                            Add Department
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {editingDepartment !== null && canManageDepartments && (
        <DepartmentFormModal
          department={editingDepartment || null}
          onClose={() => setEditingDepartment(null)}
          onSave={handleSaveDepartment}
        />
      )}

      {confirmingDepartment && (
        <DepartmentConfirmModal
          department={confirmingDepartment}
          error={deleteError}
          loading={deleting}
          onCancel={() => {
            if (!deleting) setConfirmingDepartment(null);
          }}
          onConfirm={handleDeleteDepartment}
        />
      )}
    </div>
  );
}

export default Departments;
