import {useEffect, useState} from "react";
import trashService from "./services/trashService";
import "./css/Trash.css";

const Trash = () => {
  const [deletedFiles, setDeletedFiles] = useState([]);
  const [deletedFolders, setDeletedFolders] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [processingItem, setProcessingItem] = useState(null);

  async function fetchTrash() {
    try {
      setLoading(true);
      setError("");

      const [files, folders] = await Promise.all(
          [trashService.getDeletedFiles(), trashService.getDeletedFolders(),]);

      setDeletedFiles(Array.isArray(files) ? files : []);
      setDeletedFolders(Array.isArray(folders) ? folders : []);
    } catch (err) {
      setError(err.message || "Failed to fetch Trash.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchTrash();
  }, []);

  async function restoreItem(item, type) {
    const itemId = type === "file" ? item.fileId : item.folderId;
    const actionKey = `${type}-${itemId}`;

    try {
      setProcessingItem(actionKey);
      setError("");
      setSuccess("");

      if (type === "file") {
        await trashService.restoreFile(itemId);

        setDeletedFiles(
            (previous) => previous.filter((file) => file.fileId !== itemId));

        setSuccess("File restored successfully.");
      } else {
        await trashService.restoreFolder(itemId);

        setDeletedFolders((previous) => previous.filter(
            (folder) => folder.folderId !== itemId));

        setSuccess("Folder restored successfully.");
      }
    } catch (err) {
      setError(err.message || `Unable to restore ${type}.`);
    } finally {
      setProcessingItem(null);
    }
  }

  async function permanentlyDeleteItem(item, type) {
    const itemId = type === "file" ? item.fileId : item.folderId;
    const itemName = type === "file" ? item.fileName : item.folderName;

    const confirmed = window.confirm(
        `Are you sure you want to permanently delete "${itemName}"? This action cannot be undone.`);

    if (!confirmed) {
      return;
    }

    const actionKey = `${type}-${itemId}`;

    try {
      setProcessingItem(actionKey);
      setError("");
      setSuccess("");

      if (type === "file") {
        await trashService.permanentlyDeleteFile(itemId);

        setDeletedFiles(
            (previous) => previous.filter((file) => file.fileId !== itemId));

        setSuccess("File permanently deleted.");
      } else {
        await trashService.permanentlyDeleteFolder(itemId);

        setDeletedFolders((previous) => previous.filter(
            (folder) => folder.folderId !== itemId));

        setSuccess("Folder and its contents permanently deleted.");
      }
    } catch (err) {
      setError(err.message || `Unable to permanently delete ${type}.`);
    } finally {
      setProcessingItem(null);
    }
  }

  const totalItems = deletedFiles.length + deletedFolders.length;

  function formatDate(date) {
    if (!date) {
      return "Unknown";
    }

    const parsedDate = new Date(date);

    return Number.isNaN(parsedDate.getTime()) ? "Unknown"
        : parsedDate.toLocaleDateString();
  }

  function renderTrashItem(item, type) {
    const isFile = type === "file";
    const itemId = isFile ? item.fileId : item.folderId;
    const itemName = isFile ? item.fileName : item.folderName;
    const actionKey = `${type}-${itemId}`;
    const isProcessing = processingItem === actionKey;

    return (<div className="trash-card" key={actionKey}>
          <div className="trash-file-icon">
            <span className={isFile ? "file-type-icon" : "folder-type-icon"}/>
          </div>

          <div className="trash-file-details">
            <h4 title={itemName}>{itemName}</h4>

            <p>
              {isFile ? "File" : "Folder"} · Deleted on:{" "}
              {formatDate(item.deletedAt)}
            </p>
          </div>

          <div className="trash-actions">
            <button
                type="button"
                className="restore-button"
                disabled={isProcessing || processingItem !== null}
                onClick={() => restoreItem(item, type)}
            >
              {isProcessing ? "Processing..." : "Restore"}
            </button>

            <button
                type="button"
                className="permanent-delete-button"
                disabled={isProcessing || processingItem !== null}
                onClick={() => permanentlyDeleteItem(item, type)}
            >
              Delete permanently
            </button>
          </div>
        </div>);
  }

  if (loading) {
    return <div className="trash-message">Loading Trash...</div>;
  }

  return (<div className="trash-container">
        <div className="trash-header">
          <div>
            <h2>Trash</h2>
            <p>
              Manage your deleted files and folders. Restore them
              whenever you need them.
            </p>
          </div>

          <span className="trash-count">
                    {totalItems} items
                </span>
        </div>

        {error && (<div className="alert-message error-message">
              {error}
            </div>)}

        {success && (<div className="alert-message success-message">
              {success}
            </div>)}

        {totalItems === 0 ? (<div className="trash-empty">
              <span className="trash-empty-icon"/>
              <h3>Trash is empty</h3>
              <p>Files and folders you delete will appear here.</p>
            </div>) : (<div className="trash-grid">
              {deletedFolders.map(
                  (folder) => renderTrashItem(folder, "folder"))}

              {deletedFiles.map((file) => renderTrashItem(file, "file"))}
            </div>)}
      </div>);
};

export default Trash;
