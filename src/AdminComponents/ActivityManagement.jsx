
import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const BASE_URL = "https://kkblossomschool.org/KKBlossomsWebsite/api.php";
const IMAGE_URL = "https://kkblossomschool.org/KKBlossomsWebsite/uploads";

const ActivityManagement = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const messageTimer = useRef(null);

  const [images, setImages] = useState([]);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  useEffect(() => {
    if (!localStorage.getItem("admin_id")) {
      navigate("/admin-login", { replace: true });
    } else {
      fetchImages();
    }

    return () => {
      if (messageTimer.current) {
        clearTimeout(messageTimer.current);
      }
    };
  }, []);

  // ================= MESSAGE BOX =================
  const showMessage = (text, type = "success") => {
    setMessage(text);
    setMessageType(type);

    if (messageTimer.current) {
      clearTimeout(messageTimer.current);
    }

    messageTimer.current = setTimeout(() => {
      setMessage("");
      setMessageType("");
    }, 3500);
  };

  // ================= FETCH ACTIVITY IMAGES =================
  const fetchImages = async () => {
    try {
      const res = await axios.get(`${BASE_URL}?action=getImages`);

      const data = Array.isArray(res.data)
        ? res.data
        : Array.isArray(res.data.data)
        ? res.data.data
        : [];

      setImages(
        data.filter(
          (img) =>
            String(img.category || "").trim().toLowerCase() === "activity"
        )
      );
    } catch (error) {
      console.error("Activity images error:", error);
      setImages([]);
      showMessage("Failed to load activity images.", "error");
    }
  };

  // ================= UPLOAD ACTIVITY IMAGE =================
  const handleUpload = async () => {
    if (!file) {
      showMessage("Please select an image.", "error");
      return;
    }

    if (!["image/jpeg", "image/png"].includes(file.type)) {
      showMessage("Only JPEG or PNG images are allowed.", "error");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      showMessage("File is too large. Maximum 2 MB allowed.", "error");
      return;
    }

    const formData = new FormData();
    formData.append("image", file);
    formData.append("category", "activity");
    formData.append("caption", "");

    try {
      setLoading(true);

      const res = await axios.post(
        `${BASE_URL}?action=uploadImage`,
        formData
      );

      if (res.data.status === "success") {
        setFile(null);

        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }

        await fetchImages();
        showMessage("Activity image uploaded successfully!", "success");
      } else {
        showMessage(res.data.message || "Upload failed.", "error");
      }
    } catch (error) {
      console.error("Activity upload error:", error);

      showMessage(
        error.response?.data?.message || "Server error during upload.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  // ================= UPDATE IMAGE CATEGORY =================
  const handleUpdate = async (id, category) => {
    try {
      const res = await axios.post(
        `${BASE_URL}?action=updateImage&id=${id}`,
        { category }
      );

      if (res.data.status === "updated") {
        await fetchImages();
        showMessage("Category updated successfully!", "success");
      } else {
        showMessage(
          res.data.message || "Category update failed.",
          "error"
        );
      }
    } catch (error) {
      console.error("Category update error:", error);
      showMessage("Unable to update category.", "error");
    }
  };

  // ================= DELETE ACTIVITY IMAGE =================
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this activity image?")) return;

    try {
      const res = await axios.get(
        `${BASE_URL}?action=deleteImage&id=${id}`
      );

      if (res.data.status === "deleted") {
        await fetchImages();
        showMessage("Image deleted successfully!", "success");
      } else {
        showMessage(
          res.data.message || "Unable to delete image.",
          "error"
        );
      }
    } catch (error) {
      console.error("Delete image error:", error);
      showMessage("Unable to delete image.", "error");
    }
  };

  return (
    <div style={styles.page}>
      {/* ================= HEADER ================= */}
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

        <h1 style={styles.heading}>Activity Management</h1>
      </div>

      {/* ================= MESSAGE BOX ================= */}
      {message && (
        <div
          style={{
            ...styles.messageBox,
            ...(messageType === "success"
              ? styles.successMessage
              : styles.errorMessage),
          }}
        >
          <i
            className={
              messageType === "success"
                ? "bi bi-check-circle-fill"
                : "bi bi-exclamation-circle-fill"
            }
          ></i>

          <span>{message}</span>

          <button
            onClick={() => {
              setMessage("");
              setMessageType("");
            }}
            style={styles.closeMessage}
          >
            <i className="bi bi-x-lg"></i>
          </button>
        </div>
      )}

      {/* ================= UPLOAD SECTION ================= */}
      <div style={styles.uploadSection}>
        <h3 style={styles.sectionHeading}>
          <i className="bi bi-cloud-arrow-up-fill"></i> Upload Activity Image
        </h3>

        <div style={styles.uploadControls}>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            style={styles.fileInput}
            disabled={loading}
          />

          <button
            onClick={handleUpload}
            disabled={loading}
            style={{
              ...styles.uploadButton,
              opacity: loading ? 0.7 : 1,
              cursor: loading ? "not-allowed" : "pointer",
            }}
          >
            {loading ? (
              <>
                <span style={styles.spinner}></span>
                Uploading...
              </>
            ) : (
              <>
                <i className="bi bi-upload"></i> Upload Image
              </>
            )}
          </button>
        </div>

        {file && (
          <div style={styles.selectedFile}>
            <i className="bi bi-file-earmark-image"></i>
            <span>{file.name}</span>

            <button
              type="button"
              onClick={() => {
                setFile(null);

                if (fileInputRef.current) {
                  fileInputRef.current.value = "";
                }
              }}
              style={styles.removeFileButton}
              disabled={loading}
            >
              <i className="bi bi-x-circle"></i>
            </button>
          </div>
        )}

        <p style={styles.note}>
          <i className="bi bi-info-circle"></i>
          {" "}Allowed formats: JPEG, PNG | Maximum size: 2 MB
        </p>
      </div>

      {/* ================= GALLERY SECTION ================= */}
      <h3 style={styles.galleryHeading}>
        <i className="bi bi-images"></i> Uploaded Activity Images ({images.length})
      </h3>

      {images.length === 0 ? (
        <div style={styles.emptyState}>
          <i className="bi bi-image"></i>
          <p>No activity images found.</p>
        </div>
      ) : (
        <div style={styles.imageGrid}>
          {images.map((img) => (
            <div key={img.id} style={styles.imageCard}>
              <img
                src={`${IMAGE_URL}/${String(img.image || "")
                  .replace(/^\/+/, "")
                  .split("/")
                  .map(encodeURIComponent)
                  .join("/")}`}
                alt="Activity"
                style={styles.image}
              />

              <div style={styles.imageCardBody}>
                <select
                  value={img.category || "activity"}
                  onChange={(e) => handleUpdate(img.id, e.target.value)}
                  style={styles.categorySelect}
                >
                  <option value="slider">Slider</option>
                  <option value="swapper">Swapper</option>
                  <option value="activity">Activity</option>
                </select>

                <button
                  onClick={() => handleDelete(img.id)}
                  style={styles.deleteButton}
                >
                  <i className="bi bi-trash3-fill"></i> Delete Image
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ================= STYLES =================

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
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "14px 18px",
    borderRadius: "8px",
    marginBottom: "22px",
    fontSize: "14px",
    fontWeight: "600",
  },

  successMessage: {
    background: "#e8f7ee",
    color: "#198754",
    border: "1px solid #b7e4c7",
  },

  errorMessage: {
    background: "#fff0f0",
    color: "#dc3545",
    border: "1px solid #f5c2c7",
  },

  closeMessage: {
    marginLeft: "auto",
    background: "transparent",
    border: "none",
    color: "inherit",
    cursor: "pointer",
    fontSize: "15px",
  },

  uploadSection: {
    background: "#fff",
    padding: "25px",
    borderRadius: "12px",
    boxShadow: "0 3px 15px rgba(0,0,0,0.05)",
    marginBottom: "30px",
  },

  sectionHeading: {
    color: "#253858",
    fontSize: "19px",
    marginBottom: "20px",
    display: "flex",
    alignItems: "center",
    gap: "9px",
  },

  uploadControls: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: "15px",
  },

  fileInput: {
    padding: "8px",
    border: "1px solid #dce1e8",
    borderRadius: "6px",
    background: "#fff",
    maxWidth: "100%",
  },

  uploadButton: {
    padding: "11px 22px",
    background: "#0d6efd",
    color: "#fff",
    border: "none",
    borderRadius: "7px",
    cursor: "pointer",
    fontWeight: "600",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    transition: "0.2s",
  },

  spinner: {
    width: "14px",
    height: "14px",
    border: "2px solid rgba(255,255,255,0.4)",
    borderTop: "2px solid #fff",
    borderRadius: "50%",
    display: "inline-block",
    animation: "activitySpin 0.7s linear infinite",
  },

  selectedFile: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    background: "#eef3ff",
    color: "#0d6efd",
    padding: "10px 13px",
    borderRadius: "6px",
    marginTop: "15px",
    fontSize: "13px",
    overflowWrap: "anywhere",
  },

  removeFileButton: {
    marginLeft: "auto",
    border: "none",
    background: "transparent",
    color: "#d33",
    cursor: "pointer",
    fontSize: "17px",
  },

  note: {
    color: "#888",
    fontSize: "13px",
    marginTop: "15px",
  },

  galleryHeading: {
    margin: "28px 0 20px",
    color: "#253858",
    fontSize: "20px",
    fontWeight: "700",
  },

  imageGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill,minmax(190px,1fr))",
    gap: "20px",
  },

  imageCard: {
    background: "#fff",
    border: "1px solid #e2e6ed",
    borderRadius: "10px",
    overflow: "hidden",
    boxShadow: "0 2px 9px rgba(0,0,0,0.04)",
    transition: "0.2s",
  },

  image: {
    width: "100%",
    height: "165px",
    objectFit: "cover",
    display: "block",
  },

  imageCardBody: {
    padding: "12px",
  },

  categorySelect: {
    width: "100%",
    padding: "9px",
    marginBottom: "10px",
    border: "1px solid #dce1e8",
    borderRadius: "6px",
    outline: "none",
    background: "#fff",
  },

  deleteButton: {
    width: "100%",
    padding: "9px",
    background: "#dc3545",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    fontWeight: "600",
    transition: "0.2s",
  },

  emptyState: {
    textAlign: "center",
    padding: "50px 20px",
    background: "#fff",
    borderRadius: "10px",
    color: "#8792a2",
  },
};

// ================= GLOBAL LOADER ANIMATION =================
if (
  typeof document !== "undefined" &&
  !document.getElementById("activity-management-animation")
) {
  const style = document.createElement("style");
  style.id = "activity-management-animation";
  style.innerHTML = `
    @keyframes activitySpin {
      to {
        transform: rotate(360deg);
      }
    }
  `;
  document.head.appendChild(style);
}

export default ActivityManagement;
