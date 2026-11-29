import {apiRequest} from "./api";

const BASE_URL = "/file/upload-sessions";

const uploadService = {
  initiateUpload: (file, folderId) => apiRequest(`${BASE_URL}/initiate`, {
    method: "POST", body: JSON.stringify({
      folderId,
      fileName: file.name,
      contentType: file.type || "application/octet-stream",
      sizeBytes: file.size,
    }),
  }),
  uploadPart: (sessionId, partNumber, chunk) => {
    const formData = new FormData();
    formData.append("chunk", chunk);

    return apiRequest(`${BASE_URL}/${sessionId}/parts/${partNumber}`, {
      method: "POST", body: formData,
    });
  },
  getUploadedParts: (sessionId) => apiRequest(`${BASE_URL}/${sessionId}/parts`,
      {
        method: "GET",
      }),
  completeUpload: (sessionId) => apiRequest(`${BASE_URL}/${sessionId}/complete`,
      {
        method: "POST",
      }),
  abortUpload: (sessionId) => apiRequest(`${BASE_URL}/${sessionId}`, {
    method: "DELETE",
  }),
};

export default uploadService;
