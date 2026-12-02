
import { useEffect, useState } from "react";
import searchService from "./services/searchService";
import "./css/SearchBar.css";

function SearchBar({ onFileOpen, onFolderOpen }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState({
    files: [],
    folders: [],
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const searchText = query.trim();

    if (searchText.length < 2) {
      setResults({ files: [], folders: [] });
      setLoading(false);
      setError("");
      return;
    }

    let cancelled = false;

    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        setError("");

        const response = await searchService.search(searchText);

        if (!cancelled) {
          setResults({
            files: response?.files || [],
            folders: response?.folders || [],
          });
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Search failed.");
          setResults({ files: [], folders: [] });
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }, 350);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  function clearSearch() {
    setQuery("");
    setResults({ files: [], folders: [] });
    setIsOpen(false);
  }

  function handleFileClick(file) {
    clearSearch();
    onFileOpen(file);
  }

  function handleFolderClick(folder) {
    clearSearch();
    onFolderOpen(folder);
  }

  const hasResults =
      results.files.length > 0 || results.folders.length > 0;

  return (
      <div className="cv-search">
        <div className="cv-search-input-wrapper">
          <span className="cv-search-icon">⌕</span>

          <input
              type="search"
              placeholder="Search your files and folders..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setIsOpen(true);
              }}
              onFocus={() => setIsOpen(true)}
          />

          {query && (
              <button
                  type="button"
                  className="cv-search-clear"
                  onClick={clearSearch}
              >
                ×
              </button>
          )}
        </div>

        {isOpen && query.trim().length >= 2 && (
            <div className="cv-search-dropdown">
              {loading ? (
                  <p className="cv-search-message">Searching...</p>
              ) : error ? (
                  <p className="cv-search-message cv-search-error">
                    {error}
                  </p>
              ) : !hasResults ? (
                  <p className="cv-search-message">
                    No files or folders found.
                  </p>
              ) : (
                  <>
                    {results.folders.length > 0 && (
                        <div className="cv-search-section">
                          <p className="cv-search-heading">FOLDERS</p>

                          {results.folders.map((folder) => (
                              <button
                                  type="button"
                                  className="cv-search-result"
                                  key={folder.folderId}
                                  onClick={() => handleFolderClick(folder)}
                              >
                                <span>📁</span>
                                <strong>{folder.folderName}</strong>
                                <small>Folder</small>
                              </button>
                          ))}
                        </div>
                    )}

                    {results.files.length > 0 && (
                        <div className="cv-search-section">
                          <p className="cv-search-heading">FILES</p>

                          {results.files.map((file) => (
                              <button
                                  type="button"
                                  className="cv-search-result"
                                  key={file.fileId}
                                  onClick={() => handleFileClick(file)}
                              >
                                <span>📄</span>
                                <strong>{file.fileName}</strong>
                                <small>File</small>
                              </button>
                          ))}
                        </div>
                    )}
                  </>
              )}
            </div>
        )}
      </div>
  );
}

export default SearchBar;
