
import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const BASE_URL = "https://kkblossomschool.org/KKBlossomsWebsite/api.php";
const IMAGE_URL = "https://kkblossomschool.org/KKBlossomsWebsite/uploads/FacultyImages/";

const FacultyManagement = () => {
  const navigate = useNavigate();
  const messageTimer = useRef(null);
  const fileInputRef = useRef(null);

  const [faculty, setFaculty] = useState([]);
  const [facultyRefresh, setFacultyRefresh] = useState(Date.now());

  const [facultyFile, setFacultyFile] = useState(null);
  const [facultyName, setFacultyName] = useState("");
  const [facultyRole, setFacultyRole] = useState("");
  const [facultyQualification, setFacultyQualification] = useState("");
  const [facultySubject, setFacultySubject] = useState("");
  const [facultyDescription, setFacultyDescription] = useState("");
  const [facultyType, setFacultyType] = useState("teaching");

  const [loading, setLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  useEffect(() => {
    if (!localStorage.getItem("admin_id")) {
      navigate("/admin-login");
      return;
    }

    fetchFaculty();

    return () => {
      if (messageTimer.current) {
        clearTimeout(messageTimer.current);
      }
    };
  }, [navigate]);

  const showMessage = (text, type = "success") => {
    setMessage(text);
    setMessageType(type);

    if (messageTimer.current) {
      clearTimeout(messageTimer.current);
    }

    messageTimer.current = setTimeout(() => {
      setMessage("");
      setMessageType("");
    }, 3000);
  };

  const fetchFaculty = async () => {
    try {
      const res = await axios.get(
        `${BASE_URL}?action=getFaculty&_=${Date.now()}`
      );

      setFaculty(Array.isArray(res.data) ? res.data : []);
      setFacultyRefresh(Date.now());
    } catch (error) {
      console.error(error);
      showMessage("Unable to load faculty members.", "error");
    }
  };

  const handleFacultyUpload = async () => {
    if (
      !facultyFile ||
      !facultyName.trim() ||
      !facultyRole.trim() ||
      !facultyQualification.trim()
    ) {
      showMessage("Please fill all required fields.", "error");
      return;
    }

    if (!["image/jpeg", "image/png", "image/webp"].includes(facultyFile.type)) {
      showMessage("Only JPG, PNG or WEBP images are allowed.", "error");
      return;
    }

    if (facultyFile.size > 5 * 1024 * 1024) {
      showMessage("Faculty image too large. Maximum 5 MB allowed.", "error");
      return;
    }

    const formData = new FormData();
    formData.append("image", facultyFile);
    formData.append("name", facultyName);
    formData.append("role", facultyRole);
    formData.append("qualification", facultyQualification);
    formData.append("subject", facultySubject);
    formData.append("description", facultyDescription);
    formData.append("type", facultyType);

    try {
      setLoading(true);

      const res = await axios.post(
        `${BASE_URL}?action=addFaculty`,
        formData
      );

      if (res.data.status === "success") {
        setFacultyFile(null);
        setFacultyName("");
        setFacultyRole("");
        setFacultyQualification("");
        setFacultySubject("");
        setFacultyDescription("");
        setFacultyType("teaching");

        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }

        await fetchFaculty();
        showMessage("Faculty added successfully!");
      } else {
        showMessage(res.data.message || "Upload failed.", "error");
      }
    } catch (error) {
      console.error(error);
      showMessage(
        error.response?.data?.message || "Server error while adding faculty.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  const updateFacultyField = (id, field, value) => {
    setFaculty((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      )
    );
  };

  const handleFacultyUpdate = async (item) => {
    if (!item.name?.trim() || !item.role?.trim() || !item.qualification?.trim()) {
      showMessage("Name, role and qualification are required.", "error");
      return;
    }

    if (
      item.newImage &&
      !["image/jpeg", "image/png", "image/webp"].includes(item.newImage.type)
    ) {
      showMessage("Only JPG, PNG or WEBP images are allowed.", "error");
      return;
    }

    if (item.newImage && item.newImage.size > 5 * 1024 * 1024) {
      showMessage("Faculty image too large. Maximum 5 MB allowed.", "error");
      return;
    }

    const formData = new FormData();
    formData.append("name", item.name);
    formData.append("role", item.role);
    formData.append("qualification", item.qualification || "");
    formData.append("subject", item.subject || "");
    formData.append("description", item.description || "");
    formData.append("type", item.type || "teaching");

    if (item.newImage) {
      formData.append("image", item.newImage);
    }

    try {
      setUpdatingId(item.id);

      const res = await axios.post(
        `${BASE_URL}?action=updateFaculty&id=${item.id}`,
        formData
      );

      if (res.data.status === "updated") {
        await fetchFaculty();
        showMessage("Faculty updated successfully!");
      } else {
        showMessage(res.data.message || "Failed to update faculty.", "error");
      }
    } catch (error) {
      console.error(error);
      showMessage(
        error.response?.data?.message || "Server error while updating faculty.",
        "error"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleFacultyDelete = async (id) => {
    if (!window.confirm("Delete this faculty?")) return;

    try {
      const res = await axios.get(
        `${BASE_URL}?action=deleteFaculty&id=${id}`
      );

      if (res.data.status === "deleted") {
        await fetchFaculty();
        showMessage("Faculty deleted successfully!");
      } else {
        showMessage(res.data.message || "Failed to delete faculty.", "error");
      }
    } catch (error) {
      console.error(error);
      showMessage(
        error.response?.data?.message || "Server error while deleting faculty.",
        "error"
      );
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <button
          onClick={() => navigate("/admin")}
          style={styles.backButton}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "#0b5ed7";
            e.currentTarget.style.transform = "translateY(-2px)";
            e.currentTarget.style.boxShadow =
              "0 6px 16px rgba(13,110,253,0.3)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "#0d6efd";
            e.currentTarget.style.transform = "translateY(0)";
            e.currentTarget.style.boxShadow =
              "0 3px 10px rgba(13,110,253,0.2)";
          }}
        >
          <i className="bi bi-arrow-left-circle-fill"></i>
          <span>Dashboard</span>
        </button>

        <h1 style={styles.heading}>Faculty Management</h1>
      </div>

      {message && (
        <div
          style={{
            ...styles.messageBox,
            ...(messageType === "error"
              ? styles.errorMessage
              : styles.successMessage),
          }}
        >
          <i
            className={
              messageType === "error"
                ? "bi bi-exclamation-circle-fill"
                : "bi bi-check-circle-fill"
            }
          ></i>
          <span>{message}</span>
        </div>
      )}

      <div style={styles.addBox}>
        <div style={styles.uploadHeader}>
          <div style={styles.uploadIcon}>
            <i className="bi bi-person-plus-fill"></i>
          </div>

          <div>
            <h2 style={styles.addTitle}>Add New Faculty</h2>
            <p style={styles.uploadSubtitle}>
              Enter faculty details and upload their photograph.
            </p>
          </div>
        </div>

        <div style={styles.formGrid}>
          <div style={styles.fullWidth}>
            <label style={styles.label}>Faculty Image *</label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => setFacultyFile(e.target.files[0] || null)}
              style={styles.fileInput}
            />
            <p style={styles.note}>
              JPEG, PNG or WEBP. Maximum size: 5 MB.
            </p>
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Full Name *</label>
            <input
              placeholder="Enter full name"
              value={facultyName}
              onChange={(e) => setFacultyName(e.target.value)}
              style={styles.input}
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Role *</label>
            <input
              placeholder="Enter role"
              value={facultyRole}
              onChange={(e) => setFacultyRole(e.target.value)}
              style={styles.input}
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Qualification *</label>
            <input
              placeholder="Enter qualification"
              value={facultyQualification}
              onChange={(e) => setFacultyQualification(e.target.value)}
              style={styles.input}
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Subject</label>
            <input
              placeholder="Enter subject"
              value={facultySubject}
              onChange={(e) => setFacultySubject(e.target.value)}
              style={styles.input}
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Faculty Type</label>
            <select
              value={facultyType}
              onChange={(e) => setFacultyType(e.target.value)}
              style={styles.input}
            >
              <option value="teaching">Teaching Staff</option>
              <option value="leadership">Leadership/Admin</option>
            </select>
          </div>

          <div style={styles.fullWidth}>
            <label style={styles.label}>Description</label>
            <textarea
              placeholder="Enter faculty description"
              value={facultyDescription}
              onChange={(e) => setFacultyDescription(e.target.value)}
              style={styles.descriptionInput}
            />
          </div>
        </div>

        <button
          onClick={handleFacultyUpload}
          disabled={loading}
          style={{
            ...styles.addButton,
            opacity: loading ? 0.7 : 1,
            cursor: loading ? "not-allowed" : "pointer",
          }}
        >
          <i className="bi bi-person-plus-fill"></i>
          {" "}{loading ? "Adding..." : "Add Faculty"}
        </button>
      </div>

      <div style={styles.sectionHeader}>
        <div>
          <h2 style={styles.sectionTitle}>
            Faculty Members ({faculty.length})
          </h2>
          <p style={styles.sectionSubtitle}>
            View, edit and manage your faculty members.
          </p>
        </div>

        <span style={styles.countBadge}>
          {faculty.length} Members
        </span>
      </div>

      <div style={styles.grid}>
        {faculty.map((f) => (
          <div key={f.id} style={styles.card}>
            <div style={styles.imageContainer}>
              <img
                src={
                  f.newImagePreview ||
                  `${IMAGE_URL}${f.image}?t=${facultyRefresh}`
                }
                alt={f.name}
                style={styles.image}
              />
            </div>

            <div style={styles.replaceImageBox}>
              <label style={styles.label}>Replace Image</label>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                style={styles.fileInput}
                onChange={(e) => {
                  const file = e.target.files[0];
                  if (!file) return;

                  if (
                    !["image/jpeg", "image/png", "image/webp"].includes(file.type)
                  ) {
                    showMessage("Only JPG, PNG or WEBP images are allowed.", "error");
                    e.target.value = "";
                    return;
                  }

                  if (file.size > 5 * 1024 * 1024) {
                    showMessage("Faculty image too large. Maximum 5 MB allowed.", "error");
                    e.target.value = "";
                    return;
                  }

                  updateFacultyField(f.id, "newImage", file);
                  updateFacultyField(
                    f.id,
                    "newImagePreview",
                    URL.createObjectURL(file)
                  );
                }}
              />
            </div>

            <div style={styles.cardField}>
              <label style={styles.label}>Full Name</label>
              <input
                value={f.name || ""}
                onChange={(e) =>
                  updateFacultyField(f.id, "name", e.target.value)
                }
                placeholder="Name"
                style={styles.cardInput}
              />
            </div>

            <div style={styles.cardField}>
              <label style={styles.label}>Role</label>
              <input
                value={f.role || ""}
                onChange={(e) =>
                  updateFacultyField(f.id, "role", e.target.value)
                }
                placeholder="Role"
                style={styles.cardInput}
              />
            </div>

            <div style={styles.cardField}>
              <label style={styles.label}>Qualification</label>
              <input
                value={f.qualification || ""}
                onChange={(e) =>
                  updateFacultyField(f.id, "qualification", e.target.value)
                }
                placeholder="Qualification"
                style={styles.cardInput}
              />
            </div>

            <div style={styles.cardField}>
              <label style={styles.label}>Subject</label>
              <input
                value={f.subject || ""}
                onChange={(e) =>
                  updateFacultyField(f.id, "subject", e.target.value)
                }
                placeholder="Subject"
                style={styles.cardInput}
              />
            </div>

            <div style={styles.cardField}>
              <label style={styles.label}>Description</label>
              <textarea
                value={f.description || ""}
                onChange={(e) =>
                  updateFacultyField(f.id, "description", e.target.value)
                }
                placeholder="Description"
                style={styles.cardTextarea}
              />
            </div>

            <div style={styles.cardField}>
              <label style={styles.label}>Faculty Type</label>
              <select
                value={f.type || "teaching"}
                onChange={(e) =>
                  updateFacultyField(f.id, "type", e.target.value)
                }
                style={styles.cardInput}
              >
                <option value="teaching">Teaching Staff</option>
                <option value="leadership">Leadership/Admin</option>
              </select>
            </div>

            <div style={styles.actionButtons}>
              <button
                onClick={() => handleFacultyUpdate(f)}
                disabled={updatingId === f.id}
                style={{
                  ...styles.updateButton,
                  opacity: updatingId === f.id ? 0.7 : 1,
                }}
              >
                <i className="bi bi-check-circle-fill"></i>
                {" "}{updatingId === f.id ? "Updating..." : "Update"}
              </button>

              <button
                onClick={() => handleFacultyDelete(f.id)}
                style={styles.deleteButton}
              >
                <i className="bi bi-trash3-fill"></i>
                {" "}Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {faculty.length === 0 && (
        <div style={styles.emptyState}>
          <i className="bi bi-people-fill"></i>
          <h3>No Faculty Members Found</h3>
          <p>Added faculty members will appear here.</p>
        </div>
      )}
    </div>
  );
};

const styles = {
  page: {
    padding: "140px 70px 60px",
    minHeight: "100vh",
    background: "#f5f7fb",
  },

  header: {
    position: "relative",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: "25px",
    minHeight: "60px",
  },

  heading: {
    textAlign: "center",
    color: "#253858",
    margin: 0,
    fontSize: "28px",
    fontWeight: "700",
  },

  backButton: {
    position: "absolute",
    left: "0",
    top: "0",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "9px",
    padding: "11px 22px",
    background: "#0d6efd",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "600",
    boxShadow: "0 3px 10px rgba(13,110,253,0.2)",
    transition: "all 0.25s ease",
  },

  messageBox: {
    padding: "14px 18px",
    borderRadius: "8px",
    marginBottom: "20px",
    display: "flex",
    alignItems: "center",
    gap: "10px",
    fontSize: "14px",
    fontWeight: "600",
  },

  successMessage: {
    background: "#d1e7dd",
    color: "#0f5132",
    border: "1px solid #badbcc",
  },

  errorMessage: {
    background: "#f8d7da",
    color: "#842029",
    border: "1px solid #f5c2c7",
  },

  addBox: {
    background: "#fff",
    padding: "28px",
    borderRadius: "12px",
    margin: "30px 0 40px",
    border: "1px solid #e5eaf2",
    boxShadow: "0 4px 18px rgba(0,0,0,0.05)",
  },

  uploadHeader: {
    display: "flex",
    alignItems: "center",
    gap: "15px",
    marginBottom: "25px",
  },

  uploadIcon: {
    width: "48px",
    height: "48px",
    borderRadius: "10px",
    background: "#e7f1ff",
    color: "#0d6efd",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "23px",
  },

  addTitle: {
    color: "#253858",
    fontSize: "20px",
    fontWeight: "700",
    margin: "0 0 5px",
  },

  uploadSubtitle: {
    color: "#8492a6",
    fontSize: "13px",
    margin: 0,
  },

  formGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: "18px",
  },

  field: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },

  fullWidth: {
    gridColumn: "1 / -1",
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },

  label: {
    color: "#52627a",
    fontSize: "13px",
    fontWeight: "600",
  },

  fileInput: {
    padding: "11px",
    border: "1px dashed #b8c7dc",
    borderRadius: "7px",
    background: "#f8faff",
    width: "100%",
    boxSizing: "border-box",
    cursor: "pointer",
    fontSize: "13px",
  },

  input: {
    padding: "12px",
    border: "1px solid #d8e0eb",
    borderRadius: "7px",
    outline: "none",
    fontSize: "14px",
    width: "100%",
    boxSizing: "border-box",
    background: "#fff",
  },

  descriptionInput: {
    padding: "12px",
    border: "1px solid #d8e0eb",
    borderRadius: "7px",
    outline: "none",
    fontSize: "14px",
    width: "100%",
    minHeight: "100px",
    resize: "vertical",
    boxSizing: "border-box",
    fontFamily: "inherit",
  },

  note: {
    color: "#8492a6",
    fontSize: "12px",
    margin: "0",
  },

  addButton: {
    marginTop: "22px",
    padding: "12px 25px",
    background: "#0d6efd",
    color: "#fff",
    border: "none",
    borderRadius: "7px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "600",
    transition: "all 0.25s ease",
  },

  sectionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "12px",
    marginBottom: "25px",
  },

  sectionTitle: {
    color: "#253858",
    fontSize: "22px",
    fontWeight: "700",
    margin: "0 0 5px",
  },

  sectionSubtitle: {
    color: "#8492a6",
    fontSize: "13px",
    margin: 0,
  },

  countBadge: {
    background: "#e7f1ff",
    color: "#0d6efd",
    padding: "8px 15px",
    borderRadius: "20px",
    fontSize: "13px",
    fontWeight: "600",
  },

  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
    gap: "20px",
  },

  card: {
    background: "#fff",
    border: "1px solid #e5eaf2",
    padding: "14px",
    borderRadius: "10px",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    boxShadow: "0 3px 12px rgba(0,0,0,0.04)",
  },

  imageContainer: {
    height: "180px",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
    background: "#f5f7fb",
    borderRadius: "8px",
  },

  image: {
    height: "100%",
    maxWidth: "100%",
    objectFit: "contain",
  },

  replaceImageBox: {
    display: "flex",
    flexDirection: "column",
    gap: "7px",
  },

  cardField: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },

  cardInput: {
    width: "100%",
    padding: "10px",
    border: "1px solid #d8e0eb",
    borderRadius: "6px",
    boxSizing: "border-box",
    outline: "none",
    fontSize: "13px",
    background: "#fff",
  },

  cardTextarea: {
    width: "100%",
    padding: "10px",
    border: "1px solid #d8e0eb",
    borderRadius: "6px",
    boxSizing: "border-box",
    outline: "none",
    fontSize: "13px",
    minHeight: "80px",
    resize: "vertical",
    fontFamily: "inherit",
  },

  actionButtons: {
    display: "flex",
    gap: "9px",
    marginTop: "5px",
  },

  updateButton: {
    flex: 1,
    padding: "10px",
    background: "#0d6efd",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "13px",
    fontWeight: "600",
  },

  deleteButton: {
    flex: 1,
    padding: "10px",
    background: "#dc3545",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "13px",
    fontWeight: "600",
  },

  emptyState: {
    textAlign: "center",
    padding: "55px 20px",
    background: "#fff",
    border: "1px dashed #d8e0eb",
    borderRadius: "12px",
    color: "#8492a6",
  },
};

export default FacultyManagement;
