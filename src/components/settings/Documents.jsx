import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SectionHeader, IconTile, FriendlyEmpty } from "@/components/kit";
import "react-quill/dist/quill.snow.css";
import {
  Users,
  Settings as SettingsIcon,
  Plus,
  Edit3,
  Trash2,
  FolderTree
} from "lucide-react";
import axiosInstance from "../../api/axiosInstance";
import confirmFn from "../../utility/confirmFn";
import CustomeModel from "../../common/CustomeModel";
import UpdateDocumentModel from "./departments/UpdateDocumentModel";
import NoDataFound from "../../common/NoDataFound";
import { useFormValidation } from "../../hooks/useFormValidation";

function Documents({ value }) {
  const [loader, setLoader] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [listDocument, setListDocument] = useState([]);
  const [newDocument, setNewDocument] = useState({
    type: "",
  });

  const initialValues = {
    type: "",
  };

  const validationSchema = {
    type: [{ type: "required", message: "Document name is required" }],
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setNewDocument({
      ...newDocument,
      [name]: value,
    });
  };

  const { errors, formValidation } = useFormValidation(
    initialValues,
    validationSchema
  );

  const addDocument = async () => {
    const isValid = formValidation(["type"], newDocument);
    console.log(isValid);

    if (!isValid) {
      console.error("Please fill all required fields for the document.");
      return;
    }
    setLoader(true);
    try {
      const { type } = newDocument;
      const resp = await axiosInstance.post("/setting/document-category", {
        type,
      });
      if (resp.status === 200) {
        getDocumentDetails();
      } else {
        // alert
      }
    } catch (error) {
      // alert
      console.log(error);
    } finally {
      setNewDocument({ type: "" });
      setLoader(false);
    }
  };

  const getDocumentDetails = async () => {
    try {
      const response = await axiosInstance.get(`/setting/document-category`);
      if (response.status == 200) {
        const data = response.data?.data;
        setListDocument(Array.isArray(data) ? data : []);
      } else {
        // throw alert
      }
    } catch (error) {
      console.log(error);
    } finally {
      // loader
    }
  };

  useEffect(() => {
    getDocumentDetails();
  }, []);

  return (
    <>
      <Card className="overflow-hidden shadow-xs">
        <SectionHeader
          className="border-b border-lp-border"
          tone="orange"
          icon={FolderTree}
          title="Document types"
          subtitle="The kinds of documents employees can upload, like ID proof."
        />
        <CardContent className="space-y-4 p-4">
          {/* Add New Department */}
          <div className={"lp-tone--orange rounded-xl border border-[var(--t-border)] bg-[var(--t-soft)] p-4"}>
            <h3 className="mb-3 text-sm font-semibold text-[var(--t-ink)]">
              Add a new document type
            </h3>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
            <div className="grid min-w-0 flex-1 grid-cols-1 gap-0">
              <Input
                className="w-full"
                name="type"
                placeholder="Document Name"
                value={newDocument.type}
                onChange={handleChange}
              />

              {errors.type && (
                <p className="mt-1.5 text-xs text-lp-danger">{errors.type}</p>
              )}
            </div>
            <Button
              onClick={addDocument}
              disabled={loader}
              className="w-full shrink-0 sm:w-auto"
            >
              <Plus className="h-4 w-4" />
              {loader ? "Saving..." : "Save document details"}
            </Button>
            </div>
          </div>

          {/* Existing Departments */}
          <div className="overflow-hidden rounded-lg border border-lp-border empty:hidden">
            {listDocument?.map((doc) => (
              <div
                key={doc.id}
                className="flex flex-wrap items-center justify-between gap-3 border-b border-lp-border bg-lp-surface px-4 py-2.5 last:border-b-0 hover:bg-lp-canvas"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <IconTile tone="orange" icon={FolderTree} size="sm" />
                  <h4 className="text-sm font-semibold text-lp-ink">{doc.type}</h4>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedDocument(doc)}
                  >
                    <Edit3 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-lp-danger hover:bg-lp-danger-soft hover:text-lp-danger"
                    onClick={() => {
                      confirmFn({
                        onDelete: async () => {
                          try {
                            const resp = await axiosInstance.delete(
                              `/setting/document-category/${doc?.id}`
                            );
                            if (resp?.status === 200) {
                              getDocumentDetails();
                            }
                          } catch (error) {
                            console.log(error);
                          }
                        },
                        text_no: "Cancel",
                        text_yes: "Delete",
                      });
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {listDocument?.length == 0 && (
            <FriendlyEmpty
              tone="orange"
              icon={FolderTree}
              title="No document types yet"
              description="Add one above, like ID proof or Offer letter, so employees can upload it."
            />
          )}
        </CardContent>
      </Card>
      {selectedDocument && (
        <CustomeModel
          open={!!selectedDocument}
          title="Update Department"
          OnClose={(props) => {
            setSelectedDocument(props);
          }}
        >
          <UpdateDocumentModel
            data={selectedDocument}
            OnClose={(props) => {
              setSelectedDocument(null);
              getDocumentDetails();
            }}
          />
        </CustomeModel>
      )}
    </>
  );
}

export default Documents;
