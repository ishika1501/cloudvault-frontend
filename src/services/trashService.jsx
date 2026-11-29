import {apiRequest} from "./api";

const trashService = {
  // Fetch deleted files
  getDeletedFiles: () => apiRequest("/api/v1/files/trash"),

  // Fetch deleted folders
  getDeletedFolders: () => apiRequest("/folders/trash"),

  // Restore a file
  restoreFile: (fileId) => apiRequest(`/api/v1/files/${fileId}/restore`, {
    method: "PUT",
  }),

  // Restore a folder
  restoreFolder: (folderId) => apiRequest(`/folders/${folderId}/restore`, {
    method: "PUT",
  }),

  // Permanently delete a file
  permanentlyDeleteFile: (fileId) => apiRequest(
      `/api/v1/files/${fileId}/permanent`, {
        method: "DELETE",
      }),

  // Permanently delete a folder
  permanentlyDeleteFolder: (folderId) => apiRequest(
      `/folders/${folderId}/permanent`, {
        method: "DELETE",
      }),
};

export default trashService;
