import uploadService from "./uploadService";

const CHUNK_SIZE = 8 * 1024 * 1024;
const MAX_RETRIES = 3;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function getSessionKey(file, folderId) {
  return `cloudvault_upload_${folderId}_${file.name}_${file.size}_${file.lastModified}`;
}

async function uploadChunkWithRetry(sessionId, partNumber, chunk) {
  let lastError;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      return await uploadService.uploadPart(sessionId, partNumber, chunk);
    } catch (error) {
      lastError = error;

      if (attempt < MAX_RETRIES) {
        await sleep(1000 * attempt);
      }
    }
  }

  throw lastError;
}

const resumableUpload = {
  CHUNK_SIZE,

  async uploadFile(file, folderId, onProgress = () => {
  }) {
    const sessionKey = getSessionKey(file, folderId);

    let session = null;

    // Check whether this file already has a saved upload session
    const savedSession = localStorage.getItem(sessionKey);

    if (savedSession) {
      try {
        session = JSON.parse(savedSession);

        // Verify that the session is still active
        await uploadService.getUploadedParts(session.id);
      } catch (error) {
        // Session is no longer usable; start a fresh upload
        localStorage.removeItem(sessionKey);
        session = null;
      }
    }

    // Create a session only when one cannot be resumed
    if (!session) {
      session = await uploadService.initiateUpload(file, folderId);

      if (!session?.id) {
        throw new Error("Upload session ID was not returned by the server.");
      }

      // Save session so it survives page refreshes
      localStorage.setItem(sessionKey, JSON.stringify(session));
    }

    const sessionId = session.id;

    // Fetch already uploaded chunks
    const uploadedParts = await uploadService.getUploadedParts(sessionId);

    const uploadedPartNumbers = new Set(
        (uploadedParts || []).map((part) => part.partNumber));

    const totalParts = Math.ceil(file.size / CHUNK_SIZE);

    let completedBytes = (uploadedParts || []).reduce(
        (total, part) => total + (part.size || 0), 0);

    onProgress({
      loaded: completedBytes,
      total: file.size,
      percentage: Math.min(100, Math.round((completedBytes / file.size) * 100)),
      uploadedParts: uploadedPartNumbers.size,
      totalParts,
    });

    // Upload only missing chunks
    for (let partNumber = 1; partNumber <= totalParts; partNumber++) {
      if (uploadedPartNumbers.has(partNumber)) {
        continue;
      }

      const start = (partNumber - 1) * CHUNK_SIZE;
      const end = Math.min(start + CHUNK_SIZE, file.size);
      const chunk = file.slice(start, end);

      await uploadChunkWithRetry(sessionId, partNumber, chunk);

      completedBytes += chunk.size;
      uploadedPartNumbers.add(partNumber);

      onProgress({
        loaded: completedBytes,
        total: file.size,
        percentage: Math.min(100,
            Math.round((completedBytes / file.size) * 100)),
        uploadedParts: uploadedPartNumbers.size,
        totalParts,
      });
    }

    // Complete the upload
    const result = await uploadService.completeUpload(sessionId);

    // Remove saved session after successful completion
    localStorage.removeItem(sessionKey);

    return {
      session, result,
    };
  },
};

export default resumableUpload;
