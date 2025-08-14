import { Dispatch, SetStateAction } from "react";
import { useMediaCollectionsState } from "@/api/context/MediaCollectionsContext";

type DeleteModalTypeProp = {
  isOpen: boolean;
  setIsOpen: Dispatch<SetStateAction<boolean>>;
  itemId: string;
  onChange: () => void;
};

const DeleteModal: React.FC<DeleteModalTypeProp> = ({
  isOpen,
  setIsOpen,
  itemId,
  onChange,
}) => {
  const { deleteCollection } = useMediaCollectionsState();

  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      setIsOpen(false);
    }
  };

  const handleDelete = () => {
    deleteCollection(itemId)
      .then(() => {
        setIsOpen(false);
        onChange();
      })
      .catch((err) => {
        console.log("Error deleting collection:", err);
      });
  };
  return (
    <div
      className={`fixed inset-0 h-full w-full bg-black/40 flex items-center justify-center z-50 ${
        isOpen ? "block" : "hidden"
      }`}
      onClick={handleOverlayClick}
    >
      <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-3xl relative">
        <h3 className="text-lg font-semibold text-gray-900 my-2">
          Delete Collection?
        </h3>
        <p className="text-sm text-gray-600 my-4 p-2 ">
          This action will permanently remove all selected assets from this
          collection. This cannot be undone.
        </p>
        <div className="flex justify-end space-x-4 w-full pt-4">
          <button
            onClick={() => setIsOpen(false)}
            className="px-4 py-2 h-12 border-green-800 border text-green-900 rounded-full hover:bg-gray-100 w-full text-sm"
          >
            Cancel
          </button>
          <button
            onClick={handleDelete}
            className="px-4 py-2 h-12 bg-red-700 border-red-700 border text-white rounded-full hover:bg-red-600 w-full text-sm"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteModal;
