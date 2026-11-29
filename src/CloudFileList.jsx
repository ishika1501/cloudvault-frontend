
import { useEffect, useState } from "react";
import { apiRequest } from "./services/api";
import "./css/CloudFileList.css";

function CloudFileList({
  files = [],
  onFileDeleted,
  onToggleStar,
  onFileOpen,
}) {
  const [contextMenu, setContextMenu] = useState(null);
  const [deletingFileId, setDeletingFileId] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    function handleClickOutside() {
      setContextMenu(null);
    }

    function handleEscape(event) {
      if (event.key === "Escape") {
        setContextMenu(null);
      }
    }

    document.addEventListener("click", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("click", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  function handleContextMenu(event, file) {
    event.preventDefault();
    event.stopPropagation();

    setContextMenu({
      file,
      x: event.clientX,
      y: event.clientY,
    });
  }

  async function handleToggleStar(event, file) {
    event.stopPropagation();
    setError("");

    if (!onToggleStar) {
      setError("Star functionality is not connected.");
      return;
    }

    try {
      await onToggleStar(file);
    } catch (err) {
      setError(err.message || "Unable to update Starred status.");
    }
  }

  async function handleDeleteFile() {
    const file = contextMenu?.file;

    if (!file) return;

    const fileId = file.fileId || file.id;

    setContextMenu(null);
    setError("");
    setDeletingFileId(fileId);

    try {
      await apiRequest(`/api/v1/files/${fileId}`, {
        method: "DELETE",
      });

      if (onFileDeleted) {
        await onFileDeleted(fileId);
      }
    } catch (err) {
      setError(err.message || "Unable to delete file.");
    } finally {
      setDeletingFileId(null);
    }
  }

  if (!files || files.length === 0) {
    return null;
  }

  return (
      <div className="cloud-file-list">
        {error && (
            <div className="file-error" role="alert">
              {error}
            </div>
        )}

        <div className="file-grid">
          {files.map((file) => {
            const fileId = file.fileId || file.id;
            const isDeleting = deletingFileId === fileId;

            return (
                <div
                    key={fileId}
                    className={`file-card ${isDeleting ? "deleting" : ""}`}
                    onClick={() => {
                      if (!isDeleting && onFileOpen) {
                        onFileOpen(file);
                      }
                    }}
                    onContextMenu={(event) =>
                        handleContextMenu(event, file)
                    }
                    role="button"
                    tabIndex={0}
                    onKeyDown={(event) => {
                      if (
                          (event.key === "Enter" || event.key === " ") &&
                          onFileOpen
                      ) {
                        event.preventDefault();
                        onFileOpen(file);
                      }
                    }}
                >
                  <div className="file-preview">
                    <span className="file-icon file-type-icon" aria-hidden="true" />
                    <button
                        type="button"
                        className={`file-star-btn ${file.starred ? "starred" : ""}`}
                        title={file.starred ? "Unstar file" : "Star file"}
                        aria-label={file.starred ? "Unstar file" : "Star file"}
                        onClick={(event) => handleToggleStar(event, file)}
                    >
                      {file.starred ? "★" : "☆"}
                    </button>
                  </div>

                  <div className="file-info">
                    <strong title={file.fileName}>
                      {file.fileName}
                    </strong>

                    <span>
                  {file.size
                      ? `${(file.size / 1024).toFixed(1)} KB`
                      : ""}
                </span>
                  </div>

                  {isDeleting && (
                      <div className="file-loading">
                        Deleting...
                      </div>
                  )}
                </div>
            );
          })}
        </div>

        {contextMenu && (
            <div
                className="file-context-menu"
                style={{
                  position: "fixed",
                  top: contextMenu.y,
                  left: contextMenu.x,
                  zIndex: 1000,
                }}
                onClick={(event) => event.stopPropagation()}
                onContextMenu={(event) => event.preventDefault()}
            >
              <button
                  type="button"
                  className="context-menu-item delete-action"
                  onClick={handleDeleteFile}
              >
                Delete
              </button>
            </div>
        )}
      </div>
  );
}

export default CloudFileList;
