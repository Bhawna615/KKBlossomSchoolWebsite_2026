
import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const BASE_URL = "https://kkblossomschool.org/KKBlossomsWebsite/api.php";
const IMAGE_URL = "https://kkblossomschool.org/KKBlossomsWebsite/uploads/";

const HomeBannerManagement = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const messageTimer = useRef(null);

  const [banner, setBanner] = useState(null);
  const [bannerImage, setBannerImage] = useState(null);
  const [bannerHeading, setBannerHeading] = useState("");
  const [bannerDescription, setBannerDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  useEffect(() => {
    if (!localStorage.getItem("admin_id")) {
      navigate("/admin-login");
      return;
    }

    fetchBanner();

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

  const fetchBanner = async () => {
    try {
      const res = await axios.get(`${BASE_URL}?action=getHomeBanner`);

      if (res.data.status === "success") {
        setBanner({ ...res.data.banner });
        setBannerHeading(res.data.banner.heading || "");
        setBannerDescription(res.data.banner.description || "");
      } else {
        setBanner(null);
        setBannerHeading("");
        setBannerDescription("");
      }
    } catch (error) {
      console.error("Banner fetch error:", error);
      showMessage("Unable to load home banner.", "error");
    }
  };

  const handleBannerSave = async () => {
    if (!bannerImage) {
      showMessage("Please select an image.", "error");
      return;
    }

    const formData = new FormData();
    formData.append("image", bannerImage);
    formData.append("heading", bannerHeading);
    formData.append("description", bannerDescription);

    try {
      setLoading(true);

      const res = await axios.post(
        `${BASE_URL}?action=saveHomeBanner`,
        formData
      );

      if (res.data.status === "success") {
        setBannerImage(null);

        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }

        await fetchBanner();
        showMessage("Banner saved successfully!");
      } else {
        showMessage(res.data.message || "Unable to save banner.", "error");
      }
    } catch (error) {
      console.error(error);
      showMessage(
        error.response?.data?.message ||
          "Server error while saving banner.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleBannerUpdate = async () => {
    if (!banner) return;

    const formData = new FormData();
    formData.append("heading", bannerHeading);
    formData.append("description", bannerDescription);

    if (bannerImage) {
      formData.append("image", bannerImage);
    }

    try {
      setLoading(true);

      const res = await axios.post(
        `${BASE_URL}?action=updateHomeBanner&id=${banner.id}`,
        formData
      );

      if (res.data.status === "updated") {
        setBannerImage(null);

        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }

        await fetchBanner();
        showMessage("Banner updated successfully!");
      } else {
        showMessage(res.data.message || "Unable to update banner.", "error");
      }
    } catch (error) {
      console.error(error);
      showMessage(
        error.response?.data?.message ||
          "Server error while updating banner.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleBannerDelete = async () => {
    if (!window.confirm("Delete Banner?")) return;

    try {
      const res = await axios.get(`${BASE_URL}?action=deleteHomeBanner`);

      if (res.data.status === "success") {
        setBanner(null);
        setBannerHeading("");
        setBannerDescription("");
        setBannerImage(null);

        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }

        await fetchBanner();
        showMessage("Banner deleted successfully!");
      } else {
        showMessage(res.data.message || "Unable to delete banner.", "error");
      }
    } catch (error) {
      console.error(error);
      showMessage(
        error.response?.data?.message ||
          "Server error while deleting banner.",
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

        <h1 style={styles.heading}>Home Banner Management</h1>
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

      {/* Centered Banner Upload Form */}
      <div style={styles.container}>
        <div>
          <div style={styles.uploadHeader}>
            <div style={styles.uploadIcon}>
              <i className="bi bi-image-fill"></i>
            </div>
            <div>
              <h3 style={styles.uploadTitle}>Banner Image</h3>
              <p style={styles.uploadSubtitle}>
                Upload or replace your school homepage banner.
              </p>
            </div>
          </div>

          {bannerImage ? (
            <img
              src={URL.createObjectURL(bannerImage)}
              alt="Selected banner"
              style={styles.preview}
            />
          ) : banner?.image ? (
            <img
              src={`${IMAGE_URL}${banner.image}`}
              alt="Current banner"
              style={styles.preview}
              onError={(e) => {
                e.target.src =
                  "https://dummyimage.com/900x350/eeeeee/000000&text=Banner+Not+Found";
              }}
            />
          ) : (
            <div style={styles.emptyPreview}>
              <i className="bi bi-cloud-arrow-up"></i>
              <span>No Banner Uploaded</span>
            </div>
          )}

          <label style={styles.label}>Select Banner Image</label>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            style={styles.fileInput}
            onChange={(e) => {
              if (e.target.files[0]) {
                setBannerImage(e.target.files[0]);
              }
            }}
          />
        </div>

        <div>
          <h3 style={styles.fieldTitle}>Heading</h3>

          <input
            type="text"
            value={bannerHeading}
            onChange={(e) => setBannerHeading(e.target.value)}
            placeholder="Enter banner heading"
            style={styles.input}
          />

          <h3 style={styles.fieldTitle}>Description</h3>

          <textarea
            rows={7}
            value={bannerDescription}
            onChange={(e) => setBannerDescription(e.target.value)}
            placeholder="Enter banner description"
            style={styles.textarea}
          />

          <div style={styles.actions}>
            <button
              onClick={banner ? handleBannerUpdate : handleBannerSave}
              disabled={loading}
              style={{
                ...styles.saveButton,
                opacity: loading ? 0.7 : 1,
                cursor: loading ? "not-allowed" : "pointer",
              }}
            >
              <i className="bi bi-cloud-upload-fill"></i>
              {" "}
              {loading
                ? "Saving..."
                : banner
                ? "Update Banner"
                : "Upload Banner"}
            </button>

            {banner && (
              <button
                onClick={handleBannerDelete}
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
            )}
          </div>

          <p style={styles.note}>
            <i className="bi bi-info-circle-fill"></i>
            {" "}Choose an appropriate image for the school homepage banner.
          </p>
        </div>
      </div>

      {/* Current Uploaded Banner */}
      {banner && (
        <div style={styles.currentBanner}>
          <div style={styles.currentHeader}>
            <div>
              <h2 style={styles.currentTitle}>Current Uploaded Banner</h2>
              <p style={styles.sectionSubtitle}>
                Details of your currently published homepage banner.
              </p>
            </div>

            <span style={styles.statusBadge}>
              <i className="bi bi-check-circle-fill"></i>
              {" "}Uploaded
            </span>
          </div>

          <img
            src={`${IMAGE_URL}${banner.image}`}
            alt="Uploaded banner"
            style={styles.currentImage}
            onError={(e) => {
              e.target.style.display = "none";
            }}
          />

          <div style={styles.details}>
            <h3>{banner.heading}</h3>
            <p style={{ whiteSpace: "pre-wrap", lineHeight: "28px" }}>
              {banner.description}
            </p>
            <p>
              <b>Image:</b> {banner.image}
            </p>
          </div>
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

  container: {
    maxWidth: "1000px",
    width: "100%",
    boxSizing: "border-box",
    margin: "30px auto 40px",
    padding: "28px",
    background: "#fff",
    borderRadius: "12px",
    border: "1px solid #e5eaf2",
    boxShadow: "0 4px 18px rgba(0,0,0,0.05)",
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "35px",
  },

  uploadHeader: {
    display: "flex",
    alignItems: "center",
    gap: "15px",
    marginBottom: "20px",
  },

  uploadIcon: {
    width: "48px",
    height: "48px",
    flexShrink: 0,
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

  preview: {
    width: "100%",
    height: "260px",
    objectFit: "cover",
    borderRadius: "10px",
    border: "1px solid #e5eaf2",
    marginBottom: "15px",
  },

  emptyPreview: {
    width: "100%",
    height: "260px",
    border: "2px dashed #b8c7dc",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "12px",
    borderRadius: "10px",
    marginBottom: "15px",
    background: "#f8faff",
    color: "#8492a6",
    fontSize: "14px",
  },

  label: {
    display: "block",
    color: "#253858",
    fontSize: "14px",
    fontWeight: "600",
    marginBottom: "9px",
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

  fieldTitle: {
    color: "#253858",
    fontSize: "15px",
    fontWeight: "700",
    margin: "5px 0 10px",
  },

  input: {
    width: "100%",
    padding: "13px",
    marginBottom: "22px",
    boxSizing: "border-box",
    border: "1px solid #d8e0eb",
    borderRadius: "7px",
    outline: "none",
    fontSize: "14px",
  },

  textarea: {
    width: "100%",
    padding: "13px",
    boxSizing: "border-box",
    resize: "vertical",
    border: "1px solid #d8e0eb",
    borderRadius: "7px",
    outline: "none",
    fontSize: "14px",
    fontFamily: "inherit",
  },

  actions: {
    marginTop: "25px",
    display: "flex",
    flexWrap: "wrap",
    gap: "12px",
  },

  saveButton: {
    padding: "12px 22px",
    background: "#0d6efd",
    color: "#fff",
    border: "none",
    borderRadius: "7px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "600",
    transition: "all 0.25s ease",
  },

  deleteButton: {
    padding: "12px 22px",
    background: "#dc3545",
    color: "#fff",
    border: "none",
    borderRadius: "7px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "600",
    transition: "all 0.2s ease",
  },

  note: {
    color: "#8492a6",
    fontSize: "12px",
    marginTop: "18px",
    lineHeight: "20px",
  },

  currentBanner: {
    marginTop: "45px",
    padding: "25px",
    background: "#fff",
    border: "1px solid #e5eaf2",
    borderRadius: "12px",
    boxShadow: "0 4px 18px rgba(0,0,0,0.04)",
  },

  currentHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "12px",
    marginBottom: "20px",
  },

  currentTitle: {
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

  statusBadge: {
    background: "#d1e7dd",
    color: "#0f5132",
    padding: "8px 14px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "600",
  },

  currentImage: {
    width: "100%",
    maxHeight: "350px",
    objectFit: "cover",
    borderRadius: "10px",
    marginTop: "5px",
  },

  details: {
    marginTop: "20px",
    padding: "20px",
    background: "#f8faff",
    border: "1px solid #e5eaf2",
    borderRadius: "10px",
    color: "#253858",
  },
};

export default HomeBannerManagement;
