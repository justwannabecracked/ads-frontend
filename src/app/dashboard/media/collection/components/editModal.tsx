import { Dispatch, SetStateAction, useEffect, useState } from "react";
import { useMediaCollectionsState } from "@/api/context/MediaCollectionsContext";

type EditModalTypeProp = {
  isEditOpen: boolean;
  setIsEditOpen: Dispatch<SetStateAction<boolean>>;
  name: string;
  itemId: string;
  onChange: () => void;
};

const EditModal: React.FC<EditModalTypeProp> = ({
  isEditOpen,
  setIsEditOpen,
  name,
  itemId,
  onChange,
}) => {
  const { editCollection } = useMediaCollectionsState();
  const [newName, setNewName] = useState(name);

  useEffect(() => {
    if (isEditOpen) {
      setNewName(name);
    }
  }, [isEditOpen, name]);

  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      setIsEditOpen(false);
    }
  };

  const handleEdit = async () => {
    if (!newName.trim()) return;
    try {
      await editCollection(itemId, newName);
      setIsEditOpen(false);
      onChange();
    } catch (err) {
      console.log("Error renaming collection:", err);
    }
  };

  return (
    <div
      className={`fixed inset-0 h-full w-full bg-black/40 flex items-center justify-center z-50 ${
        isEditOpen ? "block" : "hidden"
      }`}
      onClick={handleOverlayClick}
    >
      <div className="bg-white rounded-lg shadow-lg py-8 w-full max-w-3xl px-6">
        <div className="text-lg font-semibold text-gray-900 mb-2 divide-y divide-gray-200">
          Rename Collection
        </div>
        <div>
          <label
            htmlFor="text"
            className="block text-sm font-medium text-gray-700 py-2"
          >
            Collection Name
          </label>
          <div className="my-2">
            <input
              type="text"
              name="name"
              id="name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="shadow-sm py-3 px-2 outline-none border border-gray-200 block w-full sm:text-sm rounded-md"
              placeholder="Enter new collection name"
            />
          </div>
        </div>
        <div className="flex justify-end space-x-4 w-full my-3  pt-4">
          <button
            onClick={() => setIsEditOpen(false)}
            className="px-4 py-2 h-12 border-teal-800 border text-green-900 rounded-full hover:bg-gray-100 w-full text-sm"
          >
            Cancel
          </button>
          <button
            onClick={handleEdit}
            className="px-4 py-2 h-12 primary-800 border-teal-700 border text-white rounded-full hover:bg-teal-800 w-full text-sm"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditModal;
