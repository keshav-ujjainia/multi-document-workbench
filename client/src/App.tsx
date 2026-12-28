
import { useState } from "react";
import "./App.css";

import { uploadDocuments } from "./services/documentService";
import {
  analyzeDocuments,
  type AnalysisResponse,
} from "./services/analysisService";

import type { ProcessedDocument } from "./types/document";

function App() {
  const [files, setFiles] = useState<File[]>([]);
  const [documents, setDocuments] = useState<ProcessedDocument[]>([]);
  const [instruction, setInstruction] = useState("");
  const [analysis, setAnalysis] = useState<AnalysisResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleFileChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const selectedFiles = Array.from(event.target.files ?? []);

    setFiles((previous) => [...previous, ...selectedFiles]);
    setAnalysis(null);
    event.target.value = "";
  };

  const removeFile = (index: number) => {
    setFiles((previous) =>
      previous.filter((_, i) => i !== index)
    );
    setAnalysis(null);
  };

  // const handleAnalyze = async () => {
  //   if (files.length === 0 || !instruction.trim()) return;

  //   try {
  //     setLoading(true);
  //     setError("");
  //     setAnalysis(null);

  //     const uploadResult = await uploadDocuments(files);
  //     setDocuments(uploadResult.documents);

  //     const analysisResult = await analyzeDocuments(
  //       uploadResult.documents,
  //       instruction
  //     );

  //     setAnalysis(analysisResult);
  //   } catch (err) {
  //     setError(
  //       err instanceof Error ? err.message : "Analysis failed"
  //     );
  //   } finally {
  //     setLoading(false);
  //   }
  // };

const handleAnalyze = async () => {
  console.log("Analyze button clicked");
  console.log("Selected files:", files);
  console.log("Instruction:", instruction);

  if (files.length === 0 || !instruction.trim()) {
    console.log("Validation failed");
    return;
  }

  try {
    setLoading(true);
    setError("");

    console.log("Calling upload API...");

    const uploadResult = await uploadDocuments(files);

    console.log("Upload response:", uploadResult);

    setDocuments(uploadResult.documents);

    console.log("Calling analysis API...");

    const documentIds = uploadResult.documents
    .filter((document) => document.status === "success")
    .map((document) => document.id);

    const analysisResult = await analyzeDocuments(
      documentIds,
      instruction
    );

    console.log("Analysis response:", analysisResult);

    setAnalysis(analysisResult);

  } catch (err) {
    console.error("Request failed:", err);

    setError(
      err instanceof Error ? err.message : "Analysis failed"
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
          `${finding.title}\n${finding.description}\nSources: ${finding.sourceDocumentIds.join(", ")}`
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
            <div className="file-item" key={`${file.name}-${index}`}>
              <span>{file.name}</span>
              <button onClick={() => removeFile(index)}>
                Remove
              </button>
            </div>
          ))}
        </section>

        <section className="panel">
          <h2>Analysis Instructions</h2>

          <textarea
            placeholder="Compare financial values and identify inconsistencies..."
            value={instruction}
            onChange={(event) => setInstruction(event.target.value)}
          />

          <button
            className="primary-button"
            disabled={loading || files.length === 0 || !instruction.trim()}
            onClick={handleAnalyze}
          >
            {loading ? "Analysing..." : "Analyse Documents"}
          </button>

          {error && <p className="error">{error}</p>}
        </section>

        <section className="panel">
          <h2>Analysis Results</h2>

          {analysis && (
            <>
              <p>{analysis.summary}</p>

              <p>
                Analysis engine: <strong>{analysis.engine}</strong>
              </p>

              <button onClick={copyResults}>
                Copy Results
              </button>

              {analysis.findings.map((finding) => (
                <div className="result-item" key={finding.id}>
                  <h3>{finding.title}</h3>
                  <p>{finding.description}</p>

                  <p>
                    Category: {finding.category}
                  </p>

                  <strong>Source documents</strong>

                  <ul>
                    {finding.sourceDocumentIds.map((sourceId) => {
                      const source = documents.find(
                        (document) => document.id === sourceId
                      );

                      return (
                        <li key={sourceId}>
                          {source?.originalName ?? sourceId}
                        </li>
                      );
                    })}
                  </ul>

                  {finding.evidence.length > 0 && (
                    <>
                      <strong>Evidence</strong>
                      <ul>
                        {finding.evidence.map((item, index) => (
                          <li key={index}>{item}</li>
                        ))}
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
