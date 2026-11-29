
import { useEffect, useState } from "react";
import { apiRequest } from "./services/api";

const CloudFileList = ({
  files = [],
  onFileDeleted,
  onToggleStar,
  onFileOpen,
}) => {
  const [contextMenu, setContextMenu] = useState(null);
  const [deletingFileId, setDeletingFileId] = useState(null);
  const [error, setError] = useState("");

  // Open context menu on right-click
  const handleContextMenu = (event, file) => {
    event.preventDefault();
    event.stopPropagation();

    setContextMenu({
      file,
      x: Math.min(event.clientX, window.innerWidth - 220),
      y: Math.min(event.clientY, window.innerHeight - 150),
    });
  };

  // Close context menu on outside click or Escape
  useEffect(() => {
    const closeMenu = () => setContextMenu(null);

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        closeMenu();
      }
    };

    document.addEventListener("click", closeMenu);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("click", closeMenu);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  // Move file to Trash
  const handleDeleteFile = async () => {
    const file = contextMenu?.file;

    if (!file) return;

    try {
      setDeletingFileId(file.fileId);
      setError("");
      setContextMenu(null);

      await apiRequest(`/api/v1/files/${file.fileId}`, {
        method: "DELETE",
      });

      if (onFileDeleted) {
        onFileDeleted(file.fileId);
      }
    } catch (err) {
      setError(err.message || "Unable to move file to Trash.");
    } finally {
      setDeletingFileId(null);
    }
  };

  // Star or unstar file
  const handleToggleStar = async () => {
    const file = contextMenu?.file;

    if (!file) return;

    setContextMenu(null);
    setError("");

    try {
      if (onToggleStar) {
        await onToggleStar(file);
      }
    } catch (err) {
      setError(err.message || "Unable to update Starred status.");
    }
  };

  // File icons based on extension
  const getFileIcon = (fileName = "") => {
    const extension = fileName.split(".").pop().toLowerCase();

    const icons = {
      pdf: "📕",
      doc: "📘",
      docx: "📘",
      xls: "📗",
      xlsx: "📗",
      ppt: "📙",
      pptx: "📙",
      jpg: "🖼️",
      jpeg: "🖼️",
      png: "🖼️",
      gif: "🖼️",
      zip: "📦",
      rar: "📦",
      mp4: "🎬",
      mp3: "🎵",
      txt: "📄",
    };

    return icons[extension] || "📄";
  };

  // Open or preview file
  const handleFileOpen = (file) => {
    if (onFileOpen) {
      onFileOpen(file);
    }
  };

  if (files.length === 0) {
    return null;
  }

  return (
      <>
        {error && (
            <div className="alert-message error-message">
              {error}
            </div>
        )}

        {files.map((file) => (
            <div
                className="file-card"
                key={file.fileId}
                role="button"
                tabIndex={0}
                onClick={() => handleFileOpen(file)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    handleFileOpen(file);
                  }
                }}
                onContextMenu={(event) => handleContextMenu(event, file)}
            >
              <div className="file-preview">
                <span>{getFileIcon(file.fileName)}</span>

                {file.isStarred && (
                    <span className="file-star-badge">⭐</span>
                )}
              </div>

              <div className="file-info">
                <strong title={file.fileName}>
                  {file.fileName}
                </strong>

                <small>
                  {deletingFileId === file.fileId
                      ? "Moving to Trash..."
                      : "File"}
                </small>
              </div>
            </div>
        ))}

        {contextMenu && (
            <div
                className="file-context-menu"
                style={{
                  left: contextMenu.x,
                  top: contextMenu.y,
                }}
                onClick={(event) => event.stopPropagation()}
            >
              <div className="context-menu-header">
                {contextMenu.file.fileName}
              </div>

              <button
                  type="button"
                  className="context-menu-item"
                  onClick={handleToggleStar}
              >
            <span>
              {contextMenu.file.isStarred ? "☆" : "⭐"}
            </span>

                {contextMenu.file.isStarred
                    ? "Remove from Starred"
                    : "Add to Starred"}
              </button>

              <button
                  type="button"
                  className="context-menu-item delete-action"
                  onClick={handleDeleteFile}
                  disabled={deletingFileId === contextMenu.file.fileId}
              >
                <span>🗑️</span>
                Move to Trash
              </button>
            </div>
        )}
      </>
  );
};

export default CloudFileList;
