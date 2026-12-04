import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Eye, Trash2, FileText, UploadCloud, Badge } from "lucide-react";
import { employeeAPI } from "../../api/employeeApi";
import { SectionHeader, IconTile, FriendlyEmpty } from "@/components/kit";
import axiosInstance from "../../api/axiosInstance";

const documentTypes = [
  { label: "Aadhaar Card", value: "aadhaar" },
  { label: "PAN Card", value: "pan" },
  { label: "Matric Certificate", value: "matric" },
  { label: "Driving License", value: "license" },
];

const DocumentsForm = ({
  documents,
  setDocuments,
  documentType,
  employeeId,
  setNewDocs,
}) => {
  const [selectedType, setSelectedType] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  if (!Array.isArray(documents)) {
    console.error("Expected documents to be an array but got:", documents);
    return <div>Error: Documents data is invalid.</div>;
  }

  const handleAddDocument = () => {
    if (selectedType && selectedFile) {
      const previewUrl = URL.createObjectURL(selectedFile);

      const newDoc = {
        id: Date.now(),
        type: selectedType,
        file: selectedFile,
        previewUrl: previewUrl,
        isPending: true,
      };
      const newDoc1 = {
        document_category_id: selectedType,
        file: selectedFile,
        isPending: true,
      };

      setDocuments((prev) => [...prev, newDoc]);
      setNewDocs((prev) => [...prev, newDoc1]);

      setSelectedType("");
      setSelectedFile(null);
      const input = document.getElementById("docFile");
      if (input) input.value = "";
    } else {
      alert("Please select both document type and file");
    }
  };

  const handleDeleteDocument = async (doc) => {
    const confirmDelete = confirm(
      "Are you sure you want to delete this document?"
    );
    if (!confirmDelete) return;

    try {
      if (doc.isPending) {
        // Just remove from local state
        setDocuments((prev) => prev.filter((d) => d.id !== doc.id));
      } else {
        // Call API to delete existing one
        await employeeAPI.deleteDocument(doc.id, employeeId);
        setDocuments((prev) => prev.filter((d) => d.id !== doc.id));
      }
    } catch (err) {
      console.error("Failed to delete:", err);
      alert("Error deleting the document. Please try again.");
    }
  };
  const isImage = (fileName) => /\.(jpg|jpeg|png)$/i.test(fileName);
  const isPdf = (fileName) => /\.pdf$/i.test(fileName);
  return (
    <div className="space-y-4 font-graphik">
      {/* Upload Form */}
      <div className="overflow-hidden rounded-xl border border-lp-border bg-lp-surface">
      <SectionHeader
        tone="orange"
        icon={UploadCloud}
        title="Documents"
        subtitle="Upload ID proofs, certificates and more"
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-3 px-4 pb-4 pt-1 sm:px-4">
        {/* Document type */}
        <div className="flex flex-col gap-1.5">
          <Label
            htmlFor="docType"
            className="text-[13px] font-semibold leading-[18px] text-lp-ink"
          >
            Document type *
          </Label>
          <Select
            value={selectedType}
            onValueChange={(value) => setSelectedType(value)}
          >
            <SelectTrigger className="font-graphik">
              <SelectValue placeholder="Select type" />
            </SelectTrigger>
            <SelectContent className="font-graphik">
              {documentType.map((doc) => (
                <SelectItem key={doc.id} value={doc.id}>
                  {doc.type}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* File Upload */}
        <div className="flex flex-col gap-1.5">
          <Label
            htmlFor="docFile"
            className="text-[13px] font-semibold leading-[18px] text-lp-ink"
          >
            File <span className="text-xs font-normal text-lp-ink-subtle">(PDF, JPG, PNG)</span> *
          </Label>
          <Input
            id="docFile"
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            className="h-10 cursor-pointer rounded-lg border border-dashed border-lp-border-strong bg-lp-surface py-0 pl-1 text-[13px] text-lp-ink-muted shadow-none transition-colors hover:border-lp-primary hover:bg-lp-primary-soft file:mr-3 file:h-full file:cursor-pointer file:border-0 file:bg-transparent file:px-2 file:text-[13px] file:font-medium file:text-lp-primary-ink font-graphik"
            onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
          />
        </div>

        {/* Add Button */}
        <div className="flex items-end">
          <Button
            type="button"
            onClick={handleAddDocument}
            className="w-full h-10 font-graphik"
          >
            <UploadCloud className="w-4 h-4" />
            Add Document
          </Button>
        </div>
      </div>
      </div>

      {/* Unsaved Files */}
      {Array.isArray(documents) && documents.some((doc) => doc.isPending) && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <IconTile tone="amber" icon={UploadCloud} size="sm" />
            <h3 className="text-[15px] font-semibold text-lp-ink">
              Unsaved Files
            </h3>
            <Badge className="inline-flex h-6 items-center rounded-full border-transparent bg-lp-warning-soft px-2.5 text-xs font-medium text-lp-warning shadow-none hover:bg-lp-warning-soft">New</Badge>
          </div>
          <div className="grid grid-cols-1 gap-3">
            {documents
              .filter((doc) => doc.isPending)
              .reverse()
              .map((doc, index) => {
                const docType =
                  documentTypes.find((d) => d.value === doc.type)?.label ||
                  "Unknown Document";

                return (
                  <div
                    key={doc.id || index}
                    className="border border-lp-border rounded-xl px-4 py-2.5 sm:px-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 bg-lp-surface hover:bg-lp-canvas transition-colors"
                  >
                    <div className="flex items-center gap-3 w-full md:w-auto min-w-0">
                      <IconTile tone="amber" icon={FileText} />
                      <div className="min-w-0 space-y-0.5">
                        <div className="text-sm font-medium text-lp-ink flex items-center gap-2">
                          {docType}
                        </div>
                        <div className="text-xs text-lp-ink-subtle max-w-[200px] truncate">
                          {doc.file.name}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end">
                      {doc.previewUrl && /\.(jpg|jpeg|png)$/i.test(doc.file.name) && (
                        <div className="h-10 w-16 border border-lp-border rounded-sm overflow-hidden bg-lp-surface">
                          <img src={doc.previewUrl} alt="preview" className="h-full w-full object-cover" />
                        </div>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-lp-danger hover:bg-lp-danger-soft hover:text-lp-danger hover:border-lp-danger"
                        onClick={() => handleDeleteDocument(doc)}
                      >
                        <Trash2 className="w-4 h-4" />
                        Remove
                      </Button>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* Uploaded Documents */}
      {Array.isArray(documents) && documents.some((doc) => !doc.isPending) && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <IconTile tone="orange" icon={FileText} size="sm" />
            <h3 className="text-[15px] font-semibold text-lp-ink">
              Uploaded Documents
            </h3>
            <Badge variant="outline" className="inline-flex h-6 items-center rounded-full border-transparent bg-lp-sunken px-2.5 text-xs font-medium tabular-nums text-lp-ink-muted">{documents.filter(d => !d.isPending).length}</Badge>
          </div>
          <div className="grid grid-cols-1 gap-3">
            {documents
              .filter((doc) => !doc.isPending)
              .reverse()
              .map((doc, index) => {
                const docType =
                  doc.document_category?.type ||
                  documentTypes.find((d) => d.value === doc.type)?.label ||
                  "Unknown Document";

                const filePath = doc.file?.file_path || doc.previewUrl || null;
                const fileName =
                  doc.file?.file_name || doc.file?.name || "unknown";

                return (
                  <div
                    key={doc.id || index}
                    className="flex items-center justify-between gap-3 border border-lp-border rounded-xl px-4 py-2.5 sm:px-4 bg-lp-surface hover:bg-lp-canvas transition-colors group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <IconTile tone="orange" icon={FileText} />
                      <div className="min-w-0 space-y-0.5">
                        <div className="text-sm font-medium text-lp-ink truncate">
                          {docType}
                        </div>
                        <div className="text-xs text-lp-ink-subtle truncate max-w-[160px] sm:max-w-[250px]">
                          {fileName}
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      {filePath && (
                        <Button asChild variant="ghost" size="icon" className="h-8 w-8 rounded-sm text-lp-ink-muted hover:bg-lp-hover hover:text-lp-ink">
                          <a href={filePath} target="_blank" rel="noopener noreferrer" title="View Document">
                            <Eye className="w-4 h-4" />
                          </a>
                        </Button>
                      )}
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 rounded-sm text-lp-ink-muted hover:bg-lp-danger-soft hover:text-lp-danger"
                        onClick={() => handleDeleteDocument(doc)}
                        title="Delete Document"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {documents.length === 0 && (
        <div className="rounded-xl border border-dashed border-lp-border bg-lp-surface">
          <FriendlyEmpty
            tone="orange"
            icon={FileText}
            title="No documents yet"
            description="Pick a document type and file above, then click Add Document."
          />
        </div>
      )}
    </div>
  );
};

export default DocumentsForm;
