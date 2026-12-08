
import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const BASE_URL = "https://kkblossomschool.org/KKBlossomsWebsite/api.php";
const IMAGE_URL = "https://kkblossomschool.org/KKBlossomsWebsite/";

const SliderManagement = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [images, setImages] = useState([]);
  const [file, setFile] = useState(null);

  const [pageLoading, setPageLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const [deleteModal, setDeleteModal] = useState({
    open: false,
    id: null,
  });

  const [imageErrors, setImageErrors] = useState({});

  // ================= MESSAGE BOX =================
  const showMessage = (text, type = "success") => {
    setMessage(text);
    setMessageType(type);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });

    window.clearTimeout(showMessage.timeout);

    showMessage.timeout = window.setTimeout(() => {
      setMessage("");
      setMessageType("");
    }, 4000);
  };

  // ================= IMAGE URL HANDLER =================
  const getImageUrl = (image) => {
    if (!image) return "";

    const value = String(image).trim();

    if (value.startsWith("http://") || value.startsWith("https://")) {
      return value;
    }

    const cleanPath = value.replace(/^\/+/, "");

    const finalPath = cleanPath.startsWith("uploads/")
      ? cleanPath
      : `uploads/${cleanPath}`;

    const encodedPath = finalPath
      .split("/")
      .map((part) => encodeURIComponent(part))
      .join("/");

    return `${IMAGE_URL}${encodedPath}`;
  };

  // ================= AUTHENTICATION =================
  useEffect(() => {
    const admin = localStorage.getItem("admin_id");

    if (!admin) {
      navigate("/admin-login", { replace: true });
      return;
    }

    fetchImages();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ================= FETCH SLIDER IMAGES =================
  const fetchImages = async () => {
    try {
      setPageLoading(true);

      const res = await axios.get(
        `${BASE_URL}?action=getImages&_=${Date.now()}`
      );

      console.log("GET IMAGES RESPONSE:", res.data);

      const imageData = Array.isArray(res.data)
        ? res.data
        : Array.isArray(res.data.data)
        ? res.data.data
        : [];

      const sliderImages = imageData.filter(
        (img) =>
          String(img.category || "").trim().toLowerCase() === "slider"
      );

      console.log("SLIDER IMAGES:", sliderImages);

      setImages(sliderImages);
      setImageErrors({});
      setMessage("");
      setMessageType("");
    } catch (error) {
      console.error("Slider Images Error:", error);

      setImages([]);
      showMessage("Failed to load slider images. Please try again.", "error");
    } finally {
      setPageLoading(false);
    }
  };

  // ================= FILE SELECTION =================
  const handleFileChange = (e) => {
    const selectedFile = e.target.files?.[0] || null;

    if (!selectedFile) {
      setFile(null);
      return;
    }

    if (!["image/jpeg", "image/png"].includes(selectedFile.type)) {
      showMessage("Only JPEG and PNG images are allowed.", "error");
      e.target.value = "";
      setFile(null);
      return;
    }

    if (selectedFile.size > 2 * 1024 * 1024) {
      showMessage("File is too large. Maximum size allowed is 2 MB.", "error");
      e.target.value = "";
      setFile(null);
      return;
    }

    setFile(selectedFile);
    setMessage("");
    setMessageType("");
  };

  // ================= UPLOAD SLIDER IMAGE =================
  const handleUpload = async () => {
    if (!file) {
      showMessage("Please select an image before uploading.", "error");
      return;
    }

    const formData = new FormData();

    formData.append("image", file);
    formData.append("category", "slider");
    formData.append("caption", "");

    try {
      setUploading(true);

      const res = await axios.post(
        `${BASE_URL}?action=uploadImage`,
        formData
      );

      console.log("UPLOAD RESPONSE:", res.data);

      if (res.data.status === "success") {
        setFile(null);

        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }

        await fetchImages();

        showMessage("Slider image uploaded successfully.", "success");
      } else {
        showMessage(
          res.data.message || "Image upload failed.",
          "error"
        );
      }
    } catch (error) {
      console.error("Slider Upload Error:", error);

      showMessage(
        error.response?.data?.message ||
          "Server error occurred while uploading the image.",
        "error"
      );
    } finally {
      setUploading(false);
    }
  };

  // ================= UPDATE IMAGE CATEGORY =================
  const handleUpdate = async (id, newCategory) => {
    try {
      setUpdatingId(id);

      const res = await axios.post(
        `${BASE_URL}?action=updateImage&id=${id}`,
        {
          category: newCategory,
        }
      );

      console.log("CATEGORY UPDATE RESPONSE:", res.data);

      if (
        res.data.status === "updated" ||
        res.data.status === "success"
      ) {
        showMessage("Image category updated successfully.", "success");
        await fetchImages();
      } else {
        showMessage(
          res.data.message || "Category update failed.",
          "error"
        );
      }
    } catch (error) {
      console.error("Category Update Error:", error);

      showMessage("Server error while updating image category.", "error");
    } finally {
      setUpdatingId(null);
    }
  };

  // ================= OPEN DELETE MODAL =================
  const openDeleteModal = (id) => {
    setDeleteModal({
      open: true,
      id,
    });
  };

  // ================= CLOSE DELETE MODAL =================
  const closeDeleteModal = () => {
    if (deletingId) return;

    setDeleteModal({
      open: false,
      id: null,
    });
  };

  // ================= DELETE SLIDER IMAGE =================
  const handleDelete = async () => {
    const id = deleteModal.id;

    if (!id) return;

    try {
      setDeletingId(id);

      const res = await axios.get(
        `${BASE_URL}?action=deleteImage&id=${id}`
      );

      console.log("DELETE RESPONSE:", res.data);

      if (
        res.data.status === "deleted" ||
        res.data.status === "success"
      ) {
        setDeleteModal({
          open: false,
          id: null,
        });

        await fetchImages();

        showMessage("Slider image deleted successfully.", "success");
      } else {
        showMessage(
          res.data.message || "Unable to delete slider image.",
          "error"
        );
      }
    } catch (error) {
      console.error("Slider Delete Error:", error);

      showMessage("Server error while deleting slider image.", "error");
    } finally {
      setDeletingId(null);
    }
  };

  // ================= IMAGE LOAD ERROR =================
  const handleImageError = (id, imageUrl) => {
    console.error("IMAGE FAILED TO LOAD:", imageUrl);

    setImageErrors((prev) => ({
      ...prev,
      [id]: true,
    }));
  };

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        

        {/* ================= HEADER ================= */}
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
    Dashboard
  </button>

  <h1 style={styles.heading}>Slider</h1>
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
              className={`bi ${
                messageType === "success"
                  ? "bi-check-circle-fill"
                  : "bi-exclamation-circle-fill"
              }`}
              style={styles.messageIcon}
            ></i>

            <span>{message}</span>

            <button
              onClick={() => {
                setMessage("");
                setMessageType("");
              }}
              style={styles.messageClose}
            >
              <i className="bi bi-x-lg"></i>
            </button>
          </div>
        )}

        {/* ================= UPLOAD SECTION ================= */}
        <div style={styles.uploadCard}>
          <div style={styles.sectionTitleRow}>
            <div style={styles.sectionIcon}>
              <i className="bi bi-cloud-arrow-up"></i>
            </div>

            <div>
              <h3 style={styles.sectionHeading}>
                Upload Slider Image
              </h3>

              <p style={styles.sectionDescription}>
                Select an image to add it to your homepage slider.
              </p>
            </div>
          </div>

          <div style={styles.uploadControls}>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png"
              onChange={handleFileChange}
              style={styles.fileInput}
              disabled={uploading}
            />

            <button
              onClick={handleUpload}
              disabled={uploading || !file}
              style={{
                ...styles.uploadButton,
                opacity: uploading || !file ? 0.65 : 1,
                cursor: uploading || !file ? "not-allowed" : "pointer",
              }}
            >
              {uploading ? (
                <>
                  <span style={styles.buttonSpinner}></span>
                  Uploading...
                </>
              ) : (
                <>
                  <i className="bi bi-upload"></i> Upload Slider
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
                disabled={uploading}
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
        <div style={styles.gallerySection}>
          <div style={styles.galleryHeader}>
            <div>
              <h3 style={styles.sectionHeading}>
                Uploaded Slider Images
              </h3>

              <p style={styles.sectionDescription}>
                View and manage your homepage slider images.
              </p>
            </div>

            <div style={styles.galleryActions}>
              <span style={styles.count}>
                {images.length} Images
              </span>

              <button
                onClick={fetchImages}
                disabled={pageLoading}
                style={styles.refreshButton}
              >
                <i
                  className={`bi ${
                    pageLoading ? "bi-arrow-repeat" : "bi-arrow-clockwise"
                  }`}
                ></i>
                {" "}Refresh
              </button>
            </div>
          </div>

          {/* ================= PAGE LOADER ================= */}
          {pageLoading ? (
            <div style={styles.loadingContainer}>
              <div style={styles.loader}></div>

              <h3 style={styles.loadingTitle}>
                Loading Slider Images
              </h3>

              <p style={styles.loadingText}>
                Please wait while we fetch your images...
              </p>
            </div>
          ) : images.length === 0 ? (
            /* ================= EMPTY STATE ================= */
            <div style={styles.emptyState}>
              <div style={styles.emptyIconWrapper}>
                <i className="bi bi-images"></i>
              </div>

              <h3>No Slider Images Found</h3>

              <p>
                Upload an image to display it in the homepage slider.
              </p>
            </div>
          ) : (
            /* ================= IMAGE GRID ================= */
            <div style={styles.imageGrid}>
              {images.map((img) => {
                const imageUrl = getImageUrl(img.image);

                return (
                  <div key={img.id} style={styles.imageCard}>

                    <div style={styles.imageWrapper}>
                      {imageErrors[img.id] ? (
                        <div style={styles.brokenImage}>
                          <i className="bi bi-image"></i>
                          <span>Image could not be loaded</span>
                          <small>{img.image}</small>
                        </div>
                      ) : (
                        <img
                          src={imageUrl}
                          alt="Slider"
                          style={styles.image}
                          loading="lazy"
                          onError={() =>
                            handleImageError(img.id, imageUrl)
                          }
                        />
                      )}
                    </div>

                    <div style={styles.imageDetails}>
                      <p style={styles.imageName} title={img.image}>
                        <i className="bi bi-file-image"></i>{" "}
                        {img.image}
                      </p>

                      <label style={styles.label}>
                        Image Category
                      </label>

                      <select
                        value={img.category || "slider"}
                        onChange={(e) =>
                          handleUpdate(img.id, e.target.value)
                        }
                        disabled={updatingId === img.id}
                        style={{
                          ...styles.categorySelect,
                          opacity: updatingId === img.id ? 0.6 : 1,
                        }}
                      >
                        <option value="slider">Slider</option>
                        <option value="swapper">Swapper</option>
                        <option value="activity">Activity</option>
                      </select>

                      {updatingId === img.id && (
                        <div style={styles.actionLoading}>
                          <span style={styles.smallSpinner}></span>
                          Updating category...
                        </div>
                      )}

                      <button
                        onClick={() => openDeleteModal(img.id)}
                        disabled={deletingId === img.id}
                        style={styles.deleteButton}
                      >
                        <i className="bi bi-trash3"></i>
                        {" "}Delete Image
                      </button>
                    </div>

                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ================= DELETE CONFIRMATION MODAL ================= */}
      {deleteModal.open && (
        <div
          style={styles.modalOverlay}
          onClick={closeDeleteModal}
        >
          <div
            style={styles.modal}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={styles.modalIcon}>
              <i className="bi bi-trash3"></i>
            </div>

            <h3 style={styles.modalTitle}>
              Delete Slider Image?
            </h3>

            <p style={styles.modalText}>
              Are you sure you want to delete this image? This action
              cannot be undone.
            </p>

            <div style={styles.modalActions}>
              <button
                onClick={closeDeleteModal}
                disabled={!!deletingId}
                style={styles.cancelButton}
              >
                Cancel
              </button>

              <button
                onClick={handleDelete}
                disabled={!!deletingId}
                style={{
                  ...styles.confirmDeleteButton,
                  opacity: deletingId ? 0.7 : 1,
                }}
              >
                {deletingId ? (
                  <>
                    <span style={styles.buttonSpinner}></span>
                    Deleting...
                  </>
                ) : (
                  <>
                    <i className="bi bi-trash3"></i>
                    Yes, Delete
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ================= STYLES =================

const styles = {
  page: {
    minHeight: "100vh",
    padding: "145px 50px 60px",
    background: "#f5f7fb",
  },

  container: {
    maxWidth: "1250px",
    margin: "auto",
  },

  // HEADER: CENTERED TITLE + RIGHT DASHBOARD BUTTON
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

  headerContent: {
    width: "100%",
    textAlign: "center",
  },

  eyebrow: {
    color: "#0d6efd",
    fontSize: "12px",
    fontWeight: "700",
    letterSpacing: "2px",
  },

  

  subHeading: {
    color: "#777",
    marginTop: "8px",
    fontSize: "14px",
  },

  

  messageBox: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "15px 18px",
    borderRadius: "8px",
    marginBottom: "22px",
    fontSize: "14px",
    fontWeight: "500",
  },

  successMessage: {
    background: "#eaf8ef",
    border: "1px solid #b9e7c9",
    color: "#21834c",
  },

  errorMessage: {
    background: "#fff0f0",
    border: "1px solid #f5c3c3",
    color: "#c83232",
  },

  messageIcon: {
    fontSize: "19px",
  },

  messageClose: {
    marginLeft: "auto",
    background: "transparent",
    border: "none",
    color: "inherit",
    cursor: "pointer",
    fontSize: "15px",
  },

  uploadCard: {
    background: "#fff",
    padding: "25px",
    borderRadius: "10px",
    boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
    marginBottom: "35px",
  },

  sectionTitleRow: {
    display: "flex",
    alignItems: "center",
    gap: "15px",
    marginBottom: "22px",
  },

  sectionIcon: {
    width: "48px",
    height: "48px",
    borderRadius: "10px",
    background: "#eaf0ff",
    color: "#2C56BB",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "23px",
  },

  sectionHeading: {
    color: "#253858",
    fontSize: "21px",
    fontWeight: "700",
    margin: 0,
  },

  sectionDescription: {
    color: "#888",
    fontSize: "13px",
    margin: "6px 0 0",
  },

  uploadControls: {
    display: "flex",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "15px",
  },

  fileInput: {
    padding: "10px",
    border: "1px solid #ddd",
    borderRadius: "5px",
    maxWidth: "100%",
  },

  uploadButton: {
    padding: "11px 22px",
    background: "#0d6efd",
    color: "#fff",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
    fontWeight: "600",
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },

  selectedFile: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    background: "#eef3ff",
    color: "#2C56BB",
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

  gallerySection: {
    background: "#fff",
    padding: "25px",
    borderRadius: "10px",
    boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
  },

  galleryHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "12px",
    marginBottom: "25px",
  },

  galleryActions: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    flexWrap: "wrap",
  },

  count: {
    background: "#eaf0ff",
    color: "#2C56BB",
    padding: "7px 15px",
    borderRadius: "20px",
    fontWeight: "600",
    fontSize: "14px",
  },

  refreshButton: {
    padding: "8px 14px",
    border: "1px solid #dce4f7",
    background: "#fff",
    color: "#0d6efd",
    borderRadius: "6px",
    cursor: "pointer",
    fontWeight: "600",
  },

  imageGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill,minmax(220px,1fr))",
    gap: "22px",
  },

  imageCard: {
    border: "1px solid #e5e8ef",
    borderRadius: "9px",
    overflow: "hidden",
    background: "#fff",
    transition: "0.2s",
  },

  imageWrapper: {
    width: "100%",
    height: "180px",
    background: "#f2f3f6",
    overflow: "hidden",
  },

  image: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    display: "block",
  },

  brokenImage: {
    width: "100%",
    height: "100%",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    padding: "10px",
    boxSizing: "border-box",
    color: "#999",
    textAlign: "center",
    fontSize: "13px",
    overflowWrap: "anywhere",
  },

  imageDetails: {
    padding: "13px",
  },

  imageName: {
    fontSize: "12px",
    color: "#777",
    overflowWrap: "anywhere",
    marginBottom: "12px",
  },

  label: {
    display: "block",
    fontSize: "13px",
    color: "#555",
    marginBottom: "6px",
  },

  categorySelect: {
    width: "100%",
    padding: "9px",
    border: "1px solid #ddd",
    borderRadius: "5px",
    marginBottom: "12px",
    background: "#fff",
  },

  deleteButton: {
    width: "100%",
    padding: "10px",
    background: "#fff0f0",
    color: "#dc3545",
    border: "1px solid #f5d0d0",
    borderRadius: "5px",
    cursor: "pointer",
    fontWeight: "600",
  },

  actionLoading: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    color: "#2C56BB",
    fontSize: "12px",
    marginBottom: "12px",
  },

  loadingContainer: {
    minHeight: "300px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "column",
  },

  loader: {
    width: "48px",
    height: "48px",
    border: "4px solid #e5eaff",
    borderTop: "4px solid #0d6efd",
    borderRadius: "50%",
    animation: "sliderSpin 0.8s linear infinite",
  },

  loadingTitle: {
    color: "#253858",
    fontSize: "17px",
    margin: "18px 0 5px",
  },

  loadingText: {
    color: "#999",
    fontSize: "13px",
  },

  emptyState: {
    textAlign: "center",
    padding: "55px 15px",
    color: "#888",
  },

  emptyIconWrapper: {
    width: "75px",
    height: "75px",
    margin: "0 auto 15px",
    borderRadius: "50%",
    background: "#eef2ff",
    color: "#0d6efd",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "32px",
  },

  modalOverlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(20, 28, 45, 0.55)",
    backdropFilter: "blur(5px)",
    zIndex: 9999,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "20px",
  },

  modal: {
    width: "100%",
    maxWidth: "420px",
    background: "#fff",
    borderRadius: "13px",
    padding: "30px",
    textAlign: "center",
    boxShadow: "0 15px 45px rgba(0,0,0,0.2)",
  },

  modalIcon: {
    width: "60px",
    height: "60px",
    margin: "0 auto 17px",
    borderRadius: "50%",
    background: "#fff0f0",
    color: "#dc3545",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "25px",
  },

  modalTitle: {
    color: "#253858",
    fontSize: "20px",
    fontWeight: "700",
    margin: "0 0 10px",
  },

  modalText: {
    color: "#888",
    fontSize: "14px",
    lineHeight: "1.6",
    marginBottom: "25px",
  },

  modalActions: {
    display: "flex",
    justifyContent: "center",
    gap: "12px",
  },

  cancelButton: {
    padding: "11px 20px",
    background: "#f0f1f5",
    color: "#555",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    fontWeight: "600",
  },

  confirmDeleteButton: {
    padding: "11px 20px",
    background: "#dc3545",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    fontWeight: "600",
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },

  buttonSpinner: {
    display: "inline-block",
    width: "15px",
    height: "15px",
    border: "2px solid rgba(255,255,255,0.4)",
    borderTopColor: "#fff",
    borderRadius: "50%",
    animation: "sliderSpin 0.7s linear infinite",
  },

  smallSpinner: {
    display: "inline-block",
    width: "13px",
    height: "13px",
    border: "2px solid #dce4ff",
    borderTopColor: "#2C56BB",
    borderRadius: "50%",
    animation: "sliderSpin 0.7s linear infinite",
  },
};

// ================= GLOBAL LOADER ANIMATION =================
if (
  typeof document !== "undefined" &&
  !document.getElementById("slider-management-animation")
) {
  const style = document.createElement("style");
  style.id = "slider-management-animation";
  style.innerHTML = `
    @keyframes sliderSpin {
      to {
        transform: rotate(360deg);
      }
    }
  `;
  document.head.appendChild(style);
}

export default SliderManagement;
