
import { apiRequest } from "./api";

const searchService = {
  search: (query) =>
      apiRequest(
          `/api/v1/search?q=${encodeURIComponent(query)}`,
          {
            method: "GET",
            cache: "no-store",
          }
      ),
};

export default searchService;
