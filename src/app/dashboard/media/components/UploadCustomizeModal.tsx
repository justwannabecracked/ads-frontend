import { Fragment, useState, useLayoutEffect } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { TrashIcon, XIcon } from "@heroicons/react/outline";
import { useMediaLibraryState } from "@/api/context/MediaLibraryContext";
import { useCommentState } from "@/api/context/CommentContext";
import { FaPlus } from "react-icons/fa";
import NoMetadataImage from "../../../../../public/images/metadata.png";

interface UploadModalProps {
  systemMetadata?: any[];
  isOpen: boolean;
  onClose: () => void;
  cmsId: string;
  onMetadataCreated?: () => void;
}

export default function UploadCustomizeModal({
  systemMetadata,
  isOpen,
  onClose,
  cmsId,
  onMetadataCreated,
}: UploadModalProps) {
  const { getPlacements } = useMediaLibraryState();
  const { createMetadata } = useCommentState();

  useLayoutEffect(() => {
    getPlacements();
  }, []);

  type Field = {
    id: string;
    name: string;
    property: string;
    options: string[];
  };

  const flattenedFields = (systemMetadata ?? []).flatMap((category: any) =>
    category.fields.map((field: any) => ({
      ...field,
      categoryName: category.name,
    }))
  );

  const [fields, setFields] = useState<Field[]>([]);
  const [selectedField, setSelectedField] = useState<Field | null>(null);
  const [newField, setNewField] = useState<Omit<Field, "id">>({
    name: "",
    property: "",
    options: [],
  });
  const [dropdownOption, setDropdownOption] = useState("");
  const [isFieldSelectorOpen, setIsFieldSelectorOpen] = useState(false);
  const [filteredFieldOptions, setFilteredFieldOptions] = useState<any[]>([]);

  const handleSelectField = (field: Field) => {
    setSelectedField(field);
    setNewField({ ...field });
  };

  const handleDeleteField = (id: string) => {
    const updated = fields.filter((field) => field.id !== id);
    setFields(updated);
    if (selectedField?.id === id) setSelectedField(null);
  };

  const handleSaveField = async () => {
    const updated = fields.map((field) =>
      selectedField && field.id === selectedField.id
        ? { ...selectedField, ...newField }
        : field
    );
    setFields(updated);
    setSelectedField(null);

    const payload = {
      cmsId,
      fieldType: newField.property === "Dropdown input" ? "multiple" : "text",
      fieldName: newField.name,
      fieldId: updated.length,
      fieldValue: newField.options,
    };

    try {
      await createMetadata(payload);
      if (onMetadataCreated) onMetadataCreated();
      onClose();
      setNewField({ name: "", property: "", options: [] });
      setDropdownOption("");
      setFilteredFieldOptions([]);
      setIsFieldSelectorOpen(false);
      setFields((prev) => [
        ...prev,
        {
          id: `Field-${updated.length + 1}`,
          name: newField.name,
          property: newField.property,
          options: newField.options,
        },
      ]);
    } catch (err) {
      console.log("Failed to create metadata:", err);
    }
  };

  const handleAddOption = () => {
    setNewField((prev) => ({
      ...prev,
      options: [...prev.options, dropdownOption],
    }));
    setDropdownOption("");
  };

  const handleRemoveOption = (opt: string) => {
    setNewField((prev) => ({
      ...prev,
      options: prev.options.filter((o) => o !== opt),
    }));
  };

  return (
    <Transition.Root show={isOpen} as={Fragment}>
      <Dialog
        as="div"
        className="fixed z-10 inset-0 overflow-y-auto"
        onClose={onClose}
      >
        <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
          </Transition.Child>
          <span
            className="hidden sm:inline-block sm:align-middle sm:h-screen"
            aria-hidden="true"
          >
            &#8203;
          </span>
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
            enterTo="opacity-100 translate-y-0 sm:scale-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100 translate-y-0 sm:scale-100"
            leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
          >
            <div className="relative inline-block align-middle bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all max-w-6xl w-full">
              <div className="flex items-start justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">
                  Customize your Metadata
                </h3>
                <button
                  onClick={onClose}
                  className="text-gray-400 hover:text-gray-500"
                >
                  &#x2715;
                </button>
              </div>

              <div className="flex py-4">
                <div className="w-1/3 border-r border-gray-200 pr-4">
                  <button
                    onClick={() => setIsFieldSelectorOpen(true)}
                    className="text-green-500 py-2 px-4 w-full rounded-full border border-green-500 mb-4"
                  >
                    Add new metadata field{" "}
                    <FaPlus className="inline-block ml-1" />
                  </button>

                  {fields && fields.length > 0 ? (
                    <div className="mb-4">
                      <ul>
                        {fields.map((field) => (
                          <li
                            key={field.id}
                            className="flex justify-between items-center py-2 px-3 border-b hover:bg-gray-100 cursor-pointer"
                            onClick={() => handleSelectField(field)}
                          >
                            <span>{field.name}</span>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteField(field.id);
                              }}
                              className="text-red-500"
                            >
                              <TrashIcon className="h-5 w-5" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : (
                    <div className="text-sm mt-4 flex justify-center items-center flex-col">
                      <img
                        src={NoMetadataImage.src}
                        alt="Customize Metadata"
                        className="w-full h-auto rounded-lg"
                      />
                      <div className="text-sm text-gray-500 py-2 text-center">
                        <p className="py-2 font-bold text-lg">No Field Yet</p>
                        <p>To begin, select 'Add New Metadata'.</p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="w-2/3 pl-4 h-[400px] overflow-y-auto">
                  {selectedField ? (
                    <>
                      {newField.property === "Text input" && (
                        <div className="mt-2">
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Description (alt)
                          </label>
                          <textarea
                            value={newField.options[0] || ""}
                            onChange={(e) =>
                              setNewField({
                                ...newField,
                                options: [e.target.value],
                              })
                            }
                            className="w-full border rounded-md p-2"
                            placeholder="Enter description"
                          />
                        </div>
                      )}
                      {newField.property === "Dropdown input" && (
                        <div className="mt-2">
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Dropdown options
                          </label>
                          <div className="flex flex-wrap gap-2 mb-2">
                            {newField.options.map((option, index) => (
                              <span
                                key={index}
                                className="bg-gray-200 px-3 py-1 rounded-full"
                              >
                                {option}
                                <button
                                  onClick={() => handleRemoveOption(option)}
                                  className="ml-2 text-red-500"
                                >
                                  ×
                                </button>
                              </span>
                            ))}
                          </div>
                          <input
                            type="text"
                            value={dropdownOption}
                            onChange={(e) => setDropdownOption(e.target.value)}
                            onKeyDown={(e) =>
                              e.key === "Enter" && handleAddOption()
                            }
                            className="w-full border rounded-md p-2"
                            placeholder="Type and press enter to add"
                          />
                        </div>
                      )}
                      <div className="my-4">
                        <span className="text-sm text-gray-600">
                          Metadata category:
                          <span className="ml-2 bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-full text-xs font-medium">
                            {flattenedFields.find(
                              (f) => f.fieldName === newField.name
                            )?.categoryName || "Uncategorized"}
                          </span>
                        </span>
                      </div>
                      <div className="mt-4 flex justify-end">
                        <button
                          onClick={handleSaveField}
                          className="primary-800 text-white py-2 px-4 rounded-md"
                        >
                          Save
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="text-center py-20">
                      <p className="text-gray-500">Select a field to edit</p>
                    </div>
                  )}
                </div>
              </div>

              {isFieldSelectorOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
                  <div className="bg-white w-full max-w-md rounded-xl shadow p-6 relative ">
                    <div className="my-4">
                      {" "}
                      <button
                        onClick={() => setIsFieldSelectorOpen(false)}
                        className="absolute top-2 right-2 text-gray-400 hover:text-gray-600 text-lg font-bold"
                      >
                        <XIcon className="h-6 w-6" />
                      </button>
                    </div>

                    <div className="mt-7">
                      <input
                        type="text"
                        placeholder="Search"
                        className="w-full border p-2 rounded mb-4"
                        onChange={(e) => {
                          const val = e.target.value.toLowerCase();
                          setFilteredFieldOptions(
                            flattenedFields.filter((f) =>
                              f.fieldName.toLowerCase().includes(val)
                            )
                          );
                        }}
                      />
                      <ul className="max-h-64 overflow-y-auto text-gray-400">
                        {(filteredFieldOptions.length > 0
                          ? filteredFieldOptions
                          : flattenedFields
                        ).map((field) => (
                          <li
                            key={field.id}
                            className="p-2 hover:bg-gray-100 cursor-pointer border-b text-gray-700"
                            onClick={() => {
                              const newF: Field = {
                                id: `Field-${field.id}`,
                                name: field.fieldName,
                                property:
                                  field.fieldType === "select"
                                    ? "Dropdown input"
                                    : "Text input",
                                options: field.valuesJson
                                  ? JSON.parse(field.valuesJson)
                                  : [],
                              };
                              setFields((prev) => [...prev, newF]);
                              setSelectedField(newF);
                              setIsFieldSelectorOpen(false);
                            }}
                          >
                            {field.fieldName}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </Transition.Child>
        </div>
      </Dialog>
    </Transition.Root>
  );
}
