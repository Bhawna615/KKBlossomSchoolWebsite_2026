
import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./AdminDashboard.css";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const admin = localStorage.getItem("admin_id");

  useEffect(() => {
    if (!admin) {
      navigate("/admin-login", { replace: true });
    }
  }, [admin, navigate]);

  const handleLogout = () => {
    localStorage.removeItem("admin_id");
    navigate("/admin-login", { replace: true });
  };

  const tabs = [
    {
      title: "All Images",
      description: "View and manage all uploaded images",
      path: "/admin/images",
      icon: "bi-images",
    },
    {
      title: "Slider Management",
      description: "Manage website slider images",
      path: "/admin/slider",
      icon: "bi-sliders",
    },
    {
      title: "Swapper Management",
      description: "Manage swapper images",
      path: "/admin/swapper",
      icon: "bi-arrow-left-right",
    },
    {
      title: "Activity Management",
      description: "Manage school activity images",
      path: "/admin/activity",
      icon: "bi-activity",
    },
    {
      title: "Latest Updates",
      description: "Upload and manage latest updates",
      path: "/admin/latest",
      icon: "bi-newspaper",
    },
    {
      title: "Faculty Management",
      description: "Add, edit and manage faculty",
      path: "/admin/faculty",
      icon: "bi-people",
    },
    {
      title: "Celebrations Management",
      description: "Manage school celebrations",
      path: "/admin/celebrations",
      icon: "bi-calendar-event",
    },
    {
      title: "Home Banner Management",
      description: "Update the website home banner",
      path: "/admin/homebanner",
      icon: "bi-image",
    },
    {
      title: "Videos Management",
      description: "Upload, edit and delete school videos",
      path: "/admin/videos",
      icon: "bi-camera-video",
    },
  ];

  return (
    <div className="admin-dashboard">

      {/* HEADER */}
      <div className="admin-dashboard-header">
        <div className="admin-dashboard-heading">
          <span className="admin-dashboard-subtitle">
            KK BLOSSOMS SCHOOL
          </span>

          <h1>Admin Dashboard</h1>

          <p>
            Manage your school's website content from one place.
          </p>
        </div>

        {/* LOGOUT BUTTON */}
        <button
          type="button"
          className="admin-logout-button"
          onClick={handleLogout}
        >
          <i className="bi bi-box-arrow-right"></i>
          <span>Logout</span>
        </button>
      </div>

      {/* DASHBOARD CARDS */}
      <div className="admin-dashboard-grid">
        {tabs.map((tab, index) => (
          <div
            className="admin-dashboard-card"
            key={tab.path}
            onClick={() => navigate(tab.path)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                navigate(tab.path);
              }
            }}
          >
            <div className="admin-dashboard-card-top">
              <div className="admin-dashboard-icon">
                <i className={`bi ${tab.icon}`}></i>
              </div>

              <span className="admin-dashboard-card-number">
                {String(index + 1).padStart(2, "0")}
              </span>
            </div>

            <h3>{tab.title}</h3>

            <p>{tab.description}</p>

            <div className="admin-dashboard-card-footer">
              <span>Manage Section</span>
              <i className="bi bi-arrow-up-right"></i>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminDashboard;
