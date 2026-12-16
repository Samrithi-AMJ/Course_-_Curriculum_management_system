import { useEffect, useState } from "react";
import { Plus, Search, Pencil, Trash2, Building2 } from "lucide-react";
import API from "../services/api";
import "../styles/Departments.css";

function Departments() {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchDepartments = async () => {
    try {
      const response = await API.get("/departments");
      setDepartments(response.data.departments || []);
    } catch (error) {
      console.error("Failed to fetch departments:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  const filteredDepartments = departments.filter((department) =>
    `${department.name} ${department.code}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  return (
    <div className="departments-page">
      <div className="departments-header">
        <div>
          <span>ACADEMIC STRUCTURE</span>
          <h1>Departments</h1>
          <p>Manage and organize your academic departments.</p>
        </div>

        <button className="add-department-btn">
          <Plus size={18} />
          Add Department
        </button>
      </div>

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
          <p className="department-message">Loading departments...</p>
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
                        <button aria-label="Edit department">
                          <Pencil size={16} />
                        </button>
                        <button aria-label="Delete department">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredDepartments.length === 0 && (
                  <tr>
                    <td colSpan="5" className="department-message">
                      No departments found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Departments;
