
import { apiRequest } from "./api";

const storageService = {
  getStorageAnalytics: () =>
      apiRequest("/api/v1/storage/analytics", {
        method: "GET",
        cache: "no-store",
      }),
};

export default storageService;
