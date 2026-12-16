import { useEffect, useState } from "react";
import {
  GraduationCap,
  Building2,
  BookOpen,
  CalendarDays,
  BookMarked,
  LogOut,
  LayoutDashboard,
} from "lucide-react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import API from "../services/api";
import "../styles/Dashboard.css";

function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    departments: 0,
    courses: 0,
    semesters: 0,
    subjects: 0,
  });

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [departments, courses, semesters, subjects] = await Promise.all([
          API.get("/departments"),
          API.get("/courses"),
          API.get("/semesters"),
          API.get("/subjects"),
        ]);

        setStats({
          departments:
            departments.data.count ?? departments.data.departments?.length ?? 0,
          courses: courses.data.count ?? courses.data.courses?.length ?? 0,
          semesters:
            semesters.data.count ?? semesters.data.semesters?.length ?? 0,
          subjects: subjects.data.count ?? subjects.data.subjects?.length ?? 0,
        });
      } catch (error) {
        console.error("Dashboard data error:", error);
      }
    };

    fetchStats();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const navigation = [
    { name: "Overview", path: "/dashboard", icon: LayoutDashboard, end: true },
    { name: "Departments", path: "/departments", icon: Building2 },
    { name: "Courses", path: "/courses", icon: BookOpen },
    { name: "Semesters", path: "/semesters", icon: CalendarDays },
    { name: "Subjects", path: "/subjects", icon: BookMarked },
  ];

  const cards = [
    { title: "Departments", count: stats.departments, icon: Building2 },
    { title: "Courses", count: stats.courses, icon: BookOpen },
    { title: "Semesters", count: stats.semesters, icon: CalendarDays },
    { title: "Subjects", count: stats.subjects, icon: BookMarked },
  ];

  return (
    <div className="dashboard-page">
      <aside className="dashboard-sidebar">
        <div className="dashboard-brand">
          <GraduationCap size={27} />
          <span>CourseHub</span>
        </div>

        <nav className="dashboard-nav">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.name}
                to={item.path}
                end={item.end}
                className={({ isActive }) => (isActive ? "active" : "")}
              >
                <Icon size={18} />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

        <button className="logout-btn" onClick={handleLogout}>
          <LogOut size={18} />
          Logout
        </button>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <span>ACADEMIC MANAGEMENT</span>
            <h1>CourseHub Workspace</h1>
          </div>

          <div className="dashboard-user">
            <div className="user-avatar">
              {user.name?.charAt(0)?.toUpperCase() || "U"}
            </div>
            <div>
              <strong>{user.name || "User"}</strong>
              <span>{user.role || "Member"}</span>
            </div>
          </div>
        </header>

        <Outlet context={{ stats }} />

        {window.location.pathname === "/dashboard" && (
          <>
            <section className="dashboard-welcome">
              <div>
                <span>WELCOME BACK</span>
                <h2>Hello, {user.name || "User"}!</h2>
                <p>Here's an overview of your academic structure.</p>
              </div>
              <GraduationCap size={75} />
            </section>

            <section className="dashboard-stats">
              {cards.map((card) => {
                const Icon = card.icon;

                return (
                  <article className="stat-card" key={card.title}>
                    <div className="stat-icon">
                      <Icon size={23} />
                    </div>
                    <span>{card.title}</span>
                    <h2>{card.count.toString().padStart(2, "0")}</h2>
                  </article>
                );
              })}
            </section>
          </>
        )}
      </main>
    </div>
  );
}

export default Dashboard;
