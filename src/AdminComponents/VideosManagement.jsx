
import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./VideosManagement.css";

const BASE_URL = "https://kkblossomschool.org/KKBlossomsWebsite/api.php";
const VIDEO_URL = "https://kkblossomschool.org/KKBlossomsWebsite/uploads/video/";

const VideosManagement = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const messageTimer = useRef(null);

  const [videos, setVideos] = useState([]);
  const [title, setTitle] = useState("");
  const [videoFile, setVideoFile] = useState(null);

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const [deleteModal, setDeleteModal] = useState({
    open: false,
    id: null,
  });

  const [videoErrors, setVideoErrors] = useState({});

  // ================= MESSAGE BOX =================
  const showMessage = (text, type = "success") => {
    setMessage(text);
    setMessageType(type);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });

    if (messageTimer.current) {
      clearTimeout(messageTimer.current);
    }

    messageTimer.current = setTimeout(() => {
      setMessage("");
      setMessageType("");
    }, 4000);
  };

  // ================= AUTHENTICATION =================
  useEffect(() => {
    const admin = localStorage.getItem("admin_id");

    if (!admin) {
      navigate("/admin-login", { replace: true });
      return;
    }

    fetchVideos();

    return () => {
      if (messageTimer.current) {
        clearTimeout(messageTimer.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ================= FETCH VIDEOS =================
  const fetchVideos = async () => {
    try {
      setLoading(true);

      const res = await axios.get(
        `${BASE_URL}?action=getVideos&_=${Date.now()}`
      );

      console.log("GET VIDEOS RESPONSE:", res.data);

      const data = Array.isArray(res.data)
        ? res.data
        : Array.isArray(res.data.data)
        ? res.data.data
        : [];

      setVideos(data);
      setVideoErrors({});
    } catch (error) {
      console.error("Fetch Videos Error:", error);

      setVideos([]);
      showMessage("Unable to load videos. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  // ================= SELECT VIDEO =================
  const handleFileChange = (e) => {
    const selectedFile = e.target.files?.[0] || null;

    if (!selectedFile) {
      setVideoFile(null);
      return;
    }

    const allowedTypes = [
      "video/mp4",
      "video/webm",
      "video/quicktime",
    ];

    const extension = selectedFile.name
      .split(".")
      .pop()
      .toLowerCase();

    const allowedExtensions = ["mp4", "webm", "mov"];

    if (
      !allowedTypes.includes(selectedFile.type) &&
      !allowedExtensions.includes(extension)
    ) {
      showMessage(
        "Only MP4, WEBM and MOV videos are allowed.",
        "error"
      );
      e.target.value = "";
      setVideoFile(null);
      return;
    }

    // Frontend limit: 100 MB
    if (selectedFile.size > 100 * 1024 * 1024) {
      showMessage("Video size cannot exceed 100 MB.", "error");
      e.target.value = "";
      setVideoFile(null);
      return;
    }

    setVideoFile(selectedFile);
    setMessage("");
    setMessageType("");
  };

  // ================= UPLOAD VIDEO =================
  const handleUpload = async (e) => {
    e.preventDefault();

    if (!title.trim()) {
      showMessage("Please enter the video title.", "error");
      return;
    }

    if (!videoFile) {
      showMessage("Please select a video file.", "error");
      return;
    }

    const formData = new FormData();

    formData.append("title", title.trim());
    formData.append("video", videoFile);

    try {
      setUploading(true);

      const res = await axios.post(
        `${BASE_URL}?action=uploadVideo`,
        formData
      );

      console.log("UPLOAD VIDEO RESPONSE:", res.data);

      if (res.data.status === "success") {
        setTitle("");
        setVideoFile(null);

        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }

        showMessage("Video uploaded successfully.", "success");

        await fetchVideos();
      } else {
        showMessage(
          res.data.message || "Video upload failed.",
          "error"
        );
      }
    } catch (error) {
      console.error("Upload Video Error:", error);

      showMessage(
        error.response?.data?.message ||
          "Server error while uploading video. Check PHP upload limits.",
        "error"
      );
    } finally {
      setUploading(false);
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
    if (deletingId !== null) return;

    setDeleteModal({
      open: false,
      id: null,
    });
  };

  // ================= DELETE VIDEO =================
  const handleDelete = async () => {
    const id = deleteModal.id;

    if (!id) return;

    try {
      setDeletingId(id);

      const res = await axios.get(
        `${BASE_URL}?action=deleteVideo&id=${id}`
      );

      console.log("DELETE VIDEO RESPONSE:", res.data);

      if (
        res.data.status === "deleted" ||
        res.data.status === "success"
      ) {
        setDeleteModal({
          open: false,
          id: null,
        });

        showMessage("Video deleted successfully.", "success");

        await fetchVideos();
      } else {
        showMessage(
          res.data.message || "Unable to delete video.",
          "error"
        );
      }
    } catch (error) {
      console.error("Delete Video Error:", error);

      showMessage("Server error while deleting video.", "error");
    } finally {
      setDeletingId(null);
    }
  };

  // ================= VIDEO URL =================
  const getVideoUrl = (file) => {
    if (!file) return "";

    if (file.startsWith("http://") || file.startsWith("https://")) {
      return file;
    }

    return `${VIDEO_URL}${encodeURIComponent(file)}`;
  };

  // ================= VIDEO LOAD ERROR =================
  const handleVideoError = (id, url) => {
    console.error("VIDEO FAILED TO LOAD:", url);

    setVideoErrors((prev) => ({
      ...prev,
      [id]: true,
    }));
  };

  return (
    <div className="videos-management">
      <div className="videos-container">

        {/* ================= HEADER ================= */}
        <div className="videos-header">
          <button
            type="button"
            className="videos-back-button"
            onClick={() => navigate("/admin")}
          >
            <i className="bi bi-arrow-left-circle-fill"></i>
            Dashboard
          </button>

          <div className="videos-header-content" style={{marginLeft:"300px"}}>
            <span className="videos-subtitle">
              KK BLOSSOMS SCHOOL
            </span>

            <h1>Videos Management</h1>

            <p>
              Upload, view and manage school videos.
            </p>
          </div>
        </div>

        {/* ================= MESSAGE BOX ================= */}
        {message && (
          <div className={`videos-message ${messageType}`}>
            <i
              className={`bi ${
                messageType === "success"
                  ? "bi-check-circle-fill"
                  : "bi-exclamation-circle-fill"
              }`}
            ></i>

            <span>{message}</span>

            <button
              type="button"
              onClick={() => {
                setMessage("");
                setMessageType("");
              }}
            >
              <i className="bi bi-x-lg"></i>
            </button>
          </div>
        )}

        {/* ================= CENTERED UPLOAD FORM ================= */}
        <div className="videos-upload-card">
          <div className="videos-section-heading">
            <div className="videos-section-icon">
              <i className="bi bi-cloud-arrow-up-fill"></i>
            </div>

            <div>
              <h3>Upload New Video</h3>
              <p>Add a video to the school website.</p>
            </div>
          </div>

          <form onSubmit={handleUpload}>
            <div className="videos-form-group">
              <label htmlFor="videoTitle">
                Video Title <span>*</span>
              </label>

              <input
                id="videoTitle"
                type="text"
                placeholder="Enter video title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                disabled={uploading}
                maxLength={255}
              />
            </div>

            <div className="videos-form-group">
              <label htmlFor="videoFile">
                Select Video <span>*</span>
              </label>

              <input
                ref={fileInputRef}
                id="videoFile"
                type="file"
                accept="video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov"
                onChange={handleFileChange}
                disabled={uploading}
              />

              <small>
                Supported formats: MP4, WEBM, MOV. Maximum frontend
                file size: 100 MB.
              </small>
            </div>

            {videoFile && (
              <div className="videos-selected-file">
                <i className="bi bi-file-earmark-play"></i>

                <span>{videoFile.name}</span>

                <button
                  type="button"
                  onClick={() => {
                    setVideoFile(null);

                    if (fileInputRef.current) {
                      fileInputRef.current.value = "";
                    }
                  }}
                  disabled={uploading}
                >
                  <i className="bi bi-x-circle"></i>
                </button>
              </div>
            )}

            <button
              type="submit"
              className="videos-upload-button"
              disabled={uploading}
            >
              {uploading ? (
                <>
                  <span className="videos-spinner"></span>
                  Uploading Video...
                </>
              ) : (
                <>
                  <i className="bi bi-cloud-upload-fill"></i>
                  Upload Video
                </>
              )}
            </button>
          </form>

          <p className="videos-upload-note">
            <i className="bi bi-info-circle-fill"></i>
            Only MP4, WEBM and MOV formats are supported.
          </p>
        </div>

        {/* ================= EXISTING VIDEOS ================= */}
        <div className="videos-gallery-card">
          <div className="videos-gallery-header">
            <div>
              <h3>Existing Videos</h3>
              <p>All videos currently saved in your database.</p>
            </div>

            <div className="videos-gallery-actions">
              <span className="videos-count">
                {videos.length} Videos
              </span>

              <button
                type="button"
                className="videos-refresh-button"
                onClick={fetchVideos}
                disabled={loading}
              >
                <i className="bi bi-arrow-clockwise"></i>
                Refresh
              </button>
            </div>
          </div>

          {/* LOADER */}
          {loading ? (
            <div className="videos-loading">
              <div className="videos-loader"></div>
              <h4>Loading Videos</h4>
              <p>Please wait while we fetch your videos...</p>
            </div>
          ) : videos.length === 0 ? (
            /* EMPTY STATE */
            <div className="videos-empty">
              <i className="bi bi-camera-video"></i>
              <h3>No Videos Found</h3>
              <p>Upload your first school video to get started.</p>
            </div>
          ) : (
            /* VIDEO GRID */
            <div className="videos-grid">
              {videos.map((video) => {
                const videoUrl = getVideoUrl(video.file);

                return (
                  <div className="videos-item" key={video.id}>
                    <div className="videos-preview">
                      {videoErrors[video.id] ? (
                        <div className="videos-preview-error">
                          <i className="bi bi-exclamation-triangle"></i>
                          <span>Video could not be loaded</span>
                        </div>
                      ) : (
                        <video
                          controls
                          preload="metadata"
                          onError={() =>
                            handleVideoError(video.id, videoUrl)
                          }
                        >
                          <source src={videoUrl} />
                          Your browser does not support video playback.
                        </video>
                      )}
                    </div>

                    <div className="videos-item-details">
                      <h4 title={video.title}>
                        {video.title || "Untitled Video"}
                      </h4>

                      <p>
                        <i className="bi bi-file-earmark-play"></i>
                        {video.file}
                      </p>

                      <button
                        type="button"
                        className="videos-delete-button"
                        onClick={() => openDeleteModal(video.id)}
                        disabled={deletingId === video.id}
                      >
                        <i className="bi bi-trash3-fill"></i>
                        Delete Video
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
          className="videos-modal-overlay"
          onClick={closeDeleteModal}
        >
          <div
            className="videos-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="videos-modal-icon">
              <i className="bi bi-trash3-fill"></i>
            </div>

            <h3>Delete Video?</h3>

            <p>
              Are you sure you want to delete this video? This action
              cannot be undone.
            </p>

            <div className="videos-modal-actions">
              <button
                type="button"
                className="videos-cancel-button"
                onClick={closeDeleteModal}
                disabled={deletingId !== null}
              >
                Cancel
              </button>

              <button
                type="button"
                className="videos-confirm-delete"
                onClick={handleDelete}
                disabled={deletingId !== null}
              >
                {deletingId !== null ? (
                  <>
                    <span className="videos-spinner"></span>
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

export default VideosManagement;
