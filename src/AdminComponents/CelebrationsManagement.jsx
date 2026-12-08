
import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const BASE_URL = "https://kkblossomschool.org/KKBlossomsWebsite/api.php";
const IMAGE_URL =
  "https://kkblossomschool.org/KKBlossomsWebsite/uploads/AnnualDayImg/";

const CelebrationsManagement = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const messageTimer = useRef(null);

  const [celebrations, setCelebrations] = useState([]);
  const [celebrationFile, setCelebrationFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  useEffect(() => {
    if (!localStorage.getItem("admin_id")) {
      navigate("/admin-login");
      return;
    }

    fetchCelebrations();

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

  const fetchCelebrations = async () => {
    try {
      const res = await axios.get(`${BASE_URL}?action=getCelebrations`);
      setCelebrations(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      console.error(error);
      setCelebrations([]);
      showMessage("Unable to load celebration images.", "error");
    }
  };

  const handleCelebrationUpload = async () => {
    if (!celebrationFile) {
      showMessage("Please select a celebration image.", "error");
      return;
    }

    if (!["image/jpeg", "image/png", "image/webp"].includes(celebrationFile.type)) {
      showMessage("Only JPG, PNG or WEBP images are allowed.", "error");
      return;
    }

    if (celebrationFile.size > 5 * 1024 * 1024) {
      showMessage("Image too large. Maximum 5 MB allowed.", "error");
      return;
    }

    const formData = new FormData();
    formData.append("image", celebrationFile);

    try {
      setLoading(true);

      const res = await axios.post(
        `${BASE_URL}?action=uploadCelebration`,
        formData
      );

      if (res.data.status === "success") {
        setCelebrationFile(null);

        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }

        await fetchCelebrations();
        showMessage("Celebration image uploaded successfully!");
      } else {
        showMessage(res.data.message || "Upload failed.", "error");
      }
    } catch (error) {
      console.error(error);
      showMessage(
        error.response?.data?.message ||
          "Server error while uploading celebration.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCelebrationDelete = async (id) => {
    if (!window.confirm("Delete celebration image?")) return;

    try {
      const res = await axios.get(
        `${BASE_URL}?action=deleteCelebration&id=${id}`
      );

      if (res.data.status === "deleted") {
        await fetchCelebrations();
        showMessage("Celebration image deleted successfully!");
      } else {
        showMessage(res.data.message || "Delete failed.", "error");
      }
    } catch (error) {
      console.error(error);
      showMessage(
        error.response?.data?.message ||
          "Server error while deleting celebration.",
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

        <h1 style={styles.heading}>Celebrations Management</h1>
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

      <div style={styles.uploadBox}>
        <div style={styles.uploadHeader}>
          <div style={styles.uploadIcon}>
            <i className="bi bi-calendar-event-fill"></i>
          </div>

          <div>
            <h3 style={styles.uploadTitle}>Upload Celebration Image</h3>
            <p style={styles.uploadSubtitle}>
              Add images of school celebrations and events.
            </p>
          </div>
        </div>

        <label style={styles.label}>Select Celebration Image</label>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => setCelebrationFile(e.target.files[0] || null)}
          style={styles.fileInput}
        />

        {celebrationFile && (
          <div style={styles.selectedFile}>
            <i className="bi bi-image"></i>
            <span>{celebrationFile.name}</span>
          </div>
        )}

        <button
          onClick={handleCelebrationUpload}
          disabled={loading}
          style={{
            ...styles.uploadButton,
            opacity: loading ? 0.7 : 1,
            cursor: loading ? "not-allowed" : "pointer",
          }}
        >
          <i className="bi bi-cloud-upload-fill"></i>
          {" "}{loading ? "Uploading..." : "Upload Celebration"}
        </button>

        <p style={styles.note}>
          <i className="bi bi-info-circle-fill"></i>
          {" "}JPEG, PNG or WEBP images only. Maximum size: 5 MB.
        </p>
      </div>

      <div style={styles.sectionHeader}>
        <div>
          <h2 style={styles.sectionTitle}>
            Uploaded Celebrations ({celebrations.length})
          </h2>
          <p style={styles.sectionSubtitle}>
            Manage your uploaded school celebration images.
          </p>
        </div>

        <span style={styles.countBadge}>
          {celebrations.length} Images
        </span>
      </div>

      <div style={styles.grid}>
        {celebrations.map((item) => (
          <div key={item.id} style={styles.card}>
            <div style={styles.imageWrapper}>
              <img
                src={`${IMAGE_URL}${item.image}`}
                alt="Celebration"
                style={styles.image}
              />
            </div>

            <div style={styles.cardFooter}>
              <span style={styles.imageId}>Image #{item.id}</span>

              <button
                onClick={() => handleCelebrationDelete(item.id)}
                style={styles.deleteButton}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "#bb2d3b";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "#dc3545";
                }}
              >
                <i className="bi bi-trash3-fill"></i>
                {" "}Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {celebrations.length === 0 && (
        <div style={styles.emptyState}>
          <i className="bi bi-images"></i>
          <h3>No Celebration Images Found</h3>
          <p>Uploaded celebration images will appear here.</p>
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

  uploadBox: {
    maxWidth: "600px",
    padding: "28px",
    margin: "30px auto 40px",
    background: "#fff",
    borderRadius: "12px",
    border: "1px solid #e5eaf2",
    boxShadow: "0 4px 18px rgba(0,0,0,0.05)",
    display: "flex",
    flexDirection: "column",
    gap: "14px",
  },

  uploadHeader: {
    display: "flex",
    alignItems: "center",
    gap: "15px",
    marginBottom: "8px",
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

  uploadTitle: {
    color: "#253858",
    fontSize: "19px",
    fontWeight: "700",
    margin: "0 0 4px",
  },

  uploadSubtitle: {
    color: "#7a869a",
    fontSize: "13px",
    margin: 0,
  },

  label: {
    color: "#253858",
    fontSize: "14px",
    fontWeight: "600",
  },

  fileInput: {
    padding: "12px",
    border: "1px dashed #b8c7dc",
    borderRadius: "8px",
    background: "#f8faff",
    width: "100%",
    boxSizing: "border-box",
    cursor: "pointer",
  },

  selectedFile: {
    display: "flex",
    alignItems: "center",
    gap: "9px",
    color: "#0d6efd",
    background: "#e7f1ff",
    padding: "10px 12px",
    borderRadius: "7px",
    fontSize: "13px",
    overflowWrap: "anywhere",
  },

  uploadButton: {
    padding: "13px 20px",
    background: "#0d6efd",
    color: "#fff",
    border: "none",
    borderRadius: "7px",
    fontSize: "14px",
    fontWeight: "600",
    transition: "all 0.25s ease",
  },

  note: {
    color: "#7a869a",
    fontSize: "12px",
    margin: 0,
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
    gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
    gap: "20px",
  },

  card: {
    background: "#fff",
    border: "1px solid #e5eaf2",
    padding: "10px",
    borderRadius: "10px",
    boxShadow: "0 3px 12px rgba(0,0,0,0.04)",
    transition: "all 0.25s ease",
  },

  imageWrapper: {
    width: "100%",
    height: "180px",
    overflow: "hidden",
    borderRadius: "7px",
    background: "#f1f4f9",
  },

  image: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },

  cardFooter: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "8px",
    marginTop: "10px",
  },

  imageId: {
    color: "#8492a6",
    fontSize: "12px",
    fontWeight: "600",
  },

  deleteButton: {
    padding: "9px 14px",
    background: "#dc3545",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "12px",
    fontWeight: "600",
    transition: "all 0.2s ease",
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

export default CelebrationsManagement;
