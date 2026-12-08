
import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const BASE_URL = "https://kkblossomschool.org/KKBlossomsWebsite/api.php";
const IMAGE_URL = "https://kkblossomschool.org/KKBlossomsWebsite/uploads/";

const LatestUpdates = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const messageTimer = useRef(null);

  const [recentUploads, setRecentUploads] = useState([]);
  const [files, setFiles] = useState([]);
  const [caption, setCaption] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  useEffect(() => {
    if (!localStorage.getItem("admin_id")) {
      navigate("/admin-login");
      return;
    }

    fetchRecentUploads();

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

  const fetchRecentUploads = async () => {
    try {
      const res = await axios.get(`${BASE_URL}?action=getRecentUploads`);
      setRecentUploads(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      console.error(error);
      setRecentUploads([]);
    }
  };

  const handleUpload = async () => {
    if (!files.length || !caption.trim()) {
      showMessage("Please select at least one image and enter a caption.", "error");
      return;
    }

    for (const file of files) {
      if (!["image/jpeg", "image/png"].includes(file.type)) {
        showMessage(`${file.name} is not a JPEG/PNG image.`, "error");
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        showMessage(`${file.name} is larger than 5 MB.`, "error");
        return;
      }
    }

    const formData = new FormData();

    files.forEach((file) => formData.append("images[]", file));
    formData.append("caption", caption);
    formData.append("category", "home");

    try {
      setLoading(true);

      const res = await axios.post(
        `${BASE_URL}?action=uploadMultipleImages`,
        formData
      );

      if (res.data.status === "success") {
        setFiles([]);
        setCaption("");

        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }

        await fetchRecentUploads();
        showMessage("Latest updates uploaded successfully!");
      } else {
        showMessage(res.data.message || "Upload failed.", "error");
      }
    } catch (error) {
      console.error("Latest upload error:", error);
      showMessage(
        error.response?.data?.message || "Server error during upload.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this image?")) return;

    try {
      const res = await axios.get(
        `${BASE_URL}?action=deleteImageUploads&id=${id}`
      );

      if (res.data.status === "deleted") {
        await fetchRecentUploads();
        showMessage("Image deleted successfully!");
      } else {
        showMessage(res.data.message || "Unable to delete image.", "error");
      }
    } catch (error) {
      console.error(error);
      showMessage("Unable to delete image.", "error");
    }
  };

  const groupedImages = recentUploads.reduce((groups, img) => {
    const key = img.caption?.trim() || "No Caption";

    if (!groups[key]) groups[key] = [];

    groups[key].push(img);
    return groups;
  }, {});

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

        <h1 style={styles.heading}>Latest Updates Management</h1>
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
            <i className="bi bi-cloud-arrow-up-fill"></i>
          </div>

          <div>
            <h3 style={styles.uploadTitle}>Upload Latest Updates</h3>
            <p style={styles.uploadSubtitle}>
              Upload multiple images with a single caption.
            </p>
          </div>
        </div>

        <label style={styles.label}>Select Multiple Images</label>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png"
          multiple
          onChange={(e) => setFiles(Array.from(e.target.files))}
          style={styles.fileInput}
        />

        <p style={styles.selectedFiles}>
          <i className="bi bi-images"></i>
          {" "}{files.length} image(s) selected
        </p>

        {files.length > 0 && (
          <div style={styles.fileList}>
            {files.map((file, index) => (
              <div key={`${file.name}-${index}`} style={styles.fileItem}>
                <i className="bi bi-image"></i>
                <span>{file.name}</span>
              </div>
            ))}
          </div>
        )}

        <label style={styles.label}>Image Caption</label>

        <input
          type="text"
          placeholder="Enter single caption for all images"
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          style={styles.input}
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
          <i className={loading ? "bi bi-arrow-repeat" : "bi bi-cloud-upload-fill"}></i>
          {" "}{loading ? "Uploading..." : "Upload Latest Updates"}
        </button>

        <p style={styles.note}>
          <i className="bi bi-info-circle-fill"></i>
          {" "}Only JPEG and PNG images are allowed. Maximum size: 5 MB per image.
        </p>
      </div>

      <div style={styles.sectionHeader}>
        <div>
          <h2 style={styles.sectionTitle}>Latest Updates (Grouped)</h2>
          <p style={styles.sectionSubtitle}>
            Manage your uploaded latest update images.
          </p>
        </div>

        <span style={styles.countBadge}>
          {recentUploads.length} Images
        </span>
      </div>

      {Object.entries(groupedImages).map(([captionKey, images]) => (
        <div key={captionKey} style={styles.group}>
          <h3 style={styles.groupTitle}>
            <i className="bi bi-card-text"></i>
            {" "}Caption: {captionKey}
            <span style={styles.groupCount}>{images.length}</span>
          </h3>

          <div style={styles.grid}>
            {images.map((img) => (
              <div key={img.id} style={styles.card}>
                <div style={styles.imageWrapper}>
                  <img
                    src={`${IMAGE_URL}${img.image}`}
                    alt="Latest update"
                    style={styles.image}
                    onError={(e) => {
                      e.currentTarget.style.opacity = "0.3";
                    }}
                  />
                </div>

                <div style={styles.cardFooter}>
                  <span style={styles.imageId}>Image #{img.id}</span>

                  <button
                    onClick={() => handleDelete(img.id)}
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
        </div>
      ))}

      {recentUploads.length === 0 && (
        <div style={styles.emptyState}>
          <i className="bi bi-images"></i>
          <h3>No Latest Updates Found</h3>
          <p>Uploaded latest update images will appear here.</p>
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
    maxWidth: "650px",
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
    cursor: "pointer",
  },

  selectedFiles: {
    color: "#0d6efd",
    fontSize: "13px",
    fontWeight: "600",
    margin: "0",
  },

  fileList: {
    display: "flex",
    flexDirection: "column",
    gap: "7px",
    maxHeight: "130px",
    overflowY: "auto",
    padding: "10px",
    background: "#f8faff",
    borderRadius: "7px",
  },

  fileItem: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    color: "#52627a",
    fontSize: "12px",
    overflowWrap: "anywhere",
  },

  input: {
    padding: "13px",
    border: "1px solid #d8e0eb",
    borderRadius: "7px",
    outline: "none",
    fontSize: "14px",
    width: "100%",
    boxSizing: "border-box",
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
    margin: "0",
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

  group: {
    marginBottom: "30px",
    borderBottom: "1px solid #e5eaf2",
    paddingBottom: "25px",
  },

  groupTitle: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    color: "#253858",
    fontSize: "17px",
    fontWeight: "700",
    marginBottom: "18px",
  },

  groupCount: {
    background: "#e7f1ff",
    color: "#0d6efd",
    padding: "3px 9px",
    borderRadius: "15px",
    fontSize: "11px",
  },

  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(190px, 1fr))",
    gap: "20px",
  },

  card: {
    background: "#fff",
    border: "1px solid #e5eaf2",
    padding: "9px",
    borderRadius: "10px",
    boxShadow: "0 3px 12px rgba(0,0,0,0.04)",
    transition: "all 0.25s ease",
  },

  imageWrapper: {
    width: "100%",
    height: "165px",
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
    padding: "8px 13px",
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

export default LatestUpdates;
