import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import "react-quill/dist/quill.snow.css";
import { Settings as SettingsIcon, Edit3 } from "lucide-react";
import axiosInstance from "../../../api/axiosInstance";
import { useFormValidation } from "../../../hooks/useFormValidation";

function UpdateDocumentModel(props) {
  const [loader, setLoader] = useState(false);
  const {
    data: { id, type },
    OnClose,
  } = props;

  const [newDocument, setNewDocument] = useState({
    type: "",
  });

  const initialValues = {
    // Departments
    type: "",
  };

  const validationSchema = {
    // Departments validation rules
    type: [{ type: "required", message: "Document name is required" }],
  };

  const handleChange = (e) => {
    const name = e.target.name;
    const value = e.target.value;
    setNewDocument({
      ...newDocument,
      [name]: value,
    });
  };

  const { errors, formValidation } = useFormValidation(
    initialValues,
    validationSchema
  );

  const handleSubmit = async () => {
    const isValid = formValidation(["type"], newDocument);
    console.log(isValid);

    if (!isValid) {
      console.error("Please fill all required fields for the document.");
      return;
    }
    setLoader(true);
    try {
      const { type } = newDocument;

      if (!id) {
        throw new Error("Id is required");
      }

      const resp = await axiosInstance.put(`/setting/document-category/${id}`, {
        type,
      });

      if (resp.status === 200) {
        OnClose();
      } else {
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoader(false);
    }
  };

  useEffect(() => {
    setNewDocument({
      type,
    });
  }, [props]);

  return (
    <>
      <div className="w-full">
        <div className="grid grid-cols-1 gap-4">
          <Input
            className="w-full"
            placeholder="Document Name"
            name="type"
            value={newDocument.type}
            onChange={handleChange}
          />
          {errors.type && <p className="mt-1.5 text-xs text-lp-danger">{errors.type}</p>}
        </div>
        <div className="-mx-4 -mb-3 mt-4 flex flex-col-reverse gap-2 border-t border-lp-border bg-lp-canvas px-4 py-4 sm:flex-row sm:justify-end">
          <Button type="button" className="w-full border-lp-border bg-lp-surface text-lp-ink shadow-xs hover:border-lp-border-strong hover:bg-lp-hover sm:w-auto" onClick={() => OnClose()}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={loader}
            className="w-full sm:w-auto"
          >
            <Edit3 className="h-4 w-4" />
            {loader ? "Saving..." : "Update document"}
          </Button>
        </div>
      </div>
    </>
  );
}

export default UpdateDocumentModel;
