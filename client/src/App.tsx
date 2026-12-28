import { useEffect, useState } from "react";
import "./App.css";

import { uploadDocuments } from "./services/documentService";

import {
  analyzeDocuments,
  fetchAnalysisHistory,
  fetchAnalysisById,
  type AnalysisResponse,
  type AnalysisHistoryItem,
} from "./services/analysisService";

import type { ProcessedDocument } from "./types/document";

function App() {
  const [files, setFiles] = useState<File[]>([]);
  const [documents, setDocuments] = useState<ProcessedDocument[]>([]);
  const [instruction, setInstruction] = useState("");
  const [analysis, setAnalysis] = useState<AnalysisResponse | null>(null);

  const [history, setHistory] = useState<AnalysisHistoryItem[]>([]);
  const [selectedHistoryId, setSelectedHistoryId] = useState("");

  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [error, setError] = useState("");
  const [historyError, setHistoryError] = useState("");

  // Load saved analyses whenever the application opens.
  useEffect(() => {
    const loadHistory = async () => {
      try {
        setHistoryLoading(true);
        setHistoryError("");

        const result = await fetchAnalysisHistory();
        setHistory(result);
      } catch (err) {
        setHistoryError(
          err instanceof Error
            ? err.message
            : "Failed to load analysis history"
        );
      } finally {
        setHistoryLoading(false);
      }
    };

    void loadHistory();
  }, []);

  const handleFileChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const selectedFiles = Array.from(event.target.files ?? []);

    setFiles((previous) => [...previous, ...selectedFiles]);
    setAnalysis(null);
    setSelectedHistoryId("");

    event.target.value = "";
  };

  const removeFile = (index: number) => {
    setFiles((previous) =>
      previous.filter((_, i) => i !== index)
    );

    setAnalysis(null);
    setSelectedHistoryId("");
  };

  const handleAnalyze = async () => {
    if (files.length === 0 || !instruction.trim()) {
      return;
    }

    try {
      setLoading(true);
      setError("");

      const uploadResult = await uploadDocuments(files);

      setDocuments(uploadResult.documents);

      const documentIds = uploadResult.documents
        .filter((document) => document.status === "success")
        .map((document) => document.id);

      const analysisResult = await analyzeDocuments(
        documentIds,
        instruction
      );

      setAnalysis(analysisResult);
      setSelectedHistoryId(
        analysisResult.analysisId ?? ""
      );

      // Refresh saved history after successful analysis.
      const updatedHistory = await fetchAnalysisHistory();
      setHistory(updatedHistory);
    } catch (err) {
      console.error("Analysis error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Analysis failed"
      );
    } finally {
      setLoading(false);
    }
  };

  // Open a previously saved analysis.
  const handleOpenHistory = async (id: string) => {
    try {
      setLoading(true);
      setError("");

      const result = await fetchAnalysisById(id);

      setAnalysis({
        success: result.success,
        instruction: result.analysis.instruction,
        summary: result.analysis.summary,
        engine: result.analysis.engine,
        findings: result.findings,
        analysisId: result.analysis.id,
      });

      setSelectedHistoryId(id);
      setFiles([]);
      setDocuments([]);
      setInstruction(result.analysis.instruction);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to open previous analysis"
      );
    } finally {
      setLoading(false);
    }
  };

  const copyResults = async () => {
    if (!analysis) return;

    const content = [
      analysis.summary,
      ...analysis.findings.map(
        (finding) =>
          `${finding.title}\n${finding.description}\nSources: ${finding.sourceDocumentIds.join(", ")}\nEvidence: ${finding.evidence.join("; ")}`
      ),
    ].join("\n\n");

    await navigator.clipboard.writeText(content);
  };

  return (
    <div className="app-container">
      <header className="header">
        <h1>Document Intelligence Workbench</h1>
        <p>Upload, compare and analyse multiple documents.</p>
      </header>

      <main className="main-content">

        {/* Previous Analysis History */}
        <section className="panel">
          <h2>Previous Analyses</h2>

          {historyLoading && (
            <p>Loading analysis history...</p>
          )}

          {historyError && (
            <p className="error">{historyError}</p>
          )}

          {!historyLoading && history.length === 0 && (
            <p className="empty-state">
              No previous analyses found.
            </p>
          )}

          {history.map((item) => (
            <div
              className="file-item"
              key={item.id}
              style={{
                border:
                  selectedHistoryId === item.id
                    ? "2px solid #2563eb"
                    : undefined,
                padding: "12px",
                marginBottom: "10px",
              }}
            >
              <div>
                <strong>
                  {new Date(
                    item.created_at.replace(" ", "T") + "Z"
                  ).toLocaleString()}
                </strong>

                <p>
                  {item.summary}
                </p>

                <small>
                  {item.document_count} documents ·{" "}
                  {item.finding_count} findings ·{" "}
                  {item.engine}
                </small>
              </div>

              <button
                disabled={loading}
                onClick={() => handleOpenHistory(item.id)}
              >
                {selectedHistoryId === item.id
                  ? "Selected"
                  : "Open Analysis"}
              </button>
            </div>
          ))}
        </section>

        {/* Upload Documents */}
        <section className="panel">
          <h2>Upload Documents</h2>
          <p>Select multiple PDF or TXT documents.</p>

          <input
            type="file"
            accept=".pdf,.txt"
            multiple
            onChange={handleFileChange}
          />

          {files.map((file, index) => (
            <div
              className="file-item"
              key={`${file.name}-${index}`}
            >
              <span>{file.name}</span>

              <button onClick={() => removeFile(index)}>
                Remove
              </button>
            </div>
          ))}
        </section>

        {/* Analysis Instructions */}
        <section className="panel">
          <h2>Analysis Instructions</h2>

          <textarea
            placeholder="Compare financial values and identify inconsistencies..."
            value={instruction}
            onChange={(event) =>
              setInstruction(event.target.value)
            }
          />

          <button
            className="primary-button"
            disabled={
              loading ||
              files.length === 0 ||
              !instruction.trim()
            }
            onClick={handleAnalyze}
          >
            {loading ? "Analysing..." : "Analyse Documents"}
          </button>

          {error && <p className="error">{error}</p>}
        </section>

        {/* Analysis Results */}
        <section className="panel">
          <h2>Analysis Results</h2>

          {analysis && (
            <>
              <p>{analysis.summary}</p>

              <p>
                Analysis engine:{" "}
                <strong>{analysis.engine}</strong>
              </p>

              <button onClick={copyResults}>
                Copy Results
              </button>

              {analysis.findings.map((finding) => (
                <div
                  className="result-item"
                  key={finding.id}
                >
                  <h3>{finding.title}</h3>

                  <p>{finding.description}</p>

                  <p>
                    Category: {finding.category}
                  </p>

                  <strong>Source documents</strong>

                  <ul>
                    {finding.sourceDocumentIds.map(
                      (sourceId) => {
                        const source = documents.find(
                          (document) =>
                            document.id === sourceId
                        );

                        const historicalSource =
                          finding.sources?.find(
                            (item) =>
                              item.documentId === sourceId
                          );

                        return (
                          <li key={sourceId}>
                            {historicalSource?.originalName ??
                              source?.originalName ??
                              sourceId}
                          </li>
                        );
                      }
                    )}
                  </ul>

                  {finding.evidence.length > 0 && (
                    <>
                      <strong>Evidence</strong>

                      <ul>
                        {finding.evidence.map(
                          (item, index) => (
                            <li key={index}>{item}</li>
                          )
                        )}
                      </ul>
                    </>
                  )}
                </div>
              ))}
            </>
          )}

          {!analysis && (
            <p className="empty-state">
              Your analysis results will appear here.
            </p>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;