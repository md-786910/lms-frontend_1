import React, { useEffect, useState } from "react";
import { Label } from "@/components/ui/label";
import { empProfileApi } from "../../../api/employee/profile";
import LoadingSpinner from "../../../components/LoadingSpinner";
import { SectionHeader, FriendlyEmpty, IconTile } from "@/components/kit";
import { Download, FileText } from "lucide-react";

function Document() {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDocuments = async () => {
      try {
        const resp = await empProfileApi.getDocument();
        if (resp?.status === 200) {
          setDocuments(Array.isArray(resp.data?.data) ? resp.data.data : []);
        }
      } catch (error) {
        console.error("Error fetching documents:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDocuments();
  }, []);

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!documents?.length) {
    return <FriendlyEmpty tone="orange" icon={FileText} title="No documents yet" description="Documents HR uploads for you will show up here." />;
  }

  return (
    <section className="space-y-4">
      {/* Header */}
      <SectionHeader
        tone="orange"
        icon={FileText}
        title="Documents"
        subtitle="Identity and education documents on file."
        className="!px-0 !pt-0 !pb-4 border-b border-lp-border"
      />

      {/* Content */}
      <div>
        {documents.length === 0 ? (
          /* Empty State */
          <FriendlyEmpty tone="orange" icon={FileText} title="No documents available" description="Documents HR uploads for you will show up here." />
        ) : (
          <div
            className={`grid gap-4 ${
              documents.length === 1
                ? "grid-cols-1"
                : "grid-cols-1 xl:grid-cols-2"
            }`}
          >
            {documents.map((doc) => (
              <div
                key={doc.id}
                className="group relative overflow-hidden rounded-xl border border-lp-border bg-lp-surface px-4 py-2.5 transition-colors hover:border-lp-border-strong"
              >
                {/* Glow */}
                <div className="absolute inset-0 bg-lp-canvas opacity-0 transition-opacity group-hover:opacity-100" />

                <div className="relative flex flex-wrap items-center justify-between gap-3">
                  {/* Left - Info */}
                  <div className="flex min-w-0 items-center gap-3">
                  <IconTile tone="orange" icon={FileText} size="sm" />
                  <div className="min-w-0">
                    <Label className="text-sm font-semibold text-lp-ink">
                      {doc.document_category?.type || "Unknown Document"}
                    </Label>

                    <p className="mt-0.5 text-xs text-lp-ink-subtle">
                      Document number:{" "}
                      {doc.document_number ? (
                        <span className="tabular-nums text-lp-ink-muted">
                          {doc.document_number}
                        </span>
                      ) : (
                        <span className="text-lp-ink-subtle">
                          Not provided
                        </span>
                      )}
                    </p>
                  </div>
                  </div>

                  {/* Right - Download */}
                  {doc.file?.file_path && (
                    <a
                      href={doc.file.file_path}
                      download={doc.file.file_name || "document"}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-8 items-center justify-center gap-2 rounded-md border border-lp-border bg-lp-surface px-3 text-[13px] font-medium text-lp-ink shadow-xs transition-colors hover:border-lp-border-strong hover:bg-lp-hover"
                    >
                      <Download className="h-4 w-4" />
                      Download
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default Document;
