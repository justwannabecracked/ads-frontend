
import { useMediaCollectionsState } from "@/api/context/MediaCollectionsContext";
import toast from "react-hot-toast";


type CreateModalProps = {
  isCreateOpen: boolean;
  onClose: () => void;
};

const CreateModal: React.FC<CreateModalProps> = ({ isCreateOpen, onClose }) => {
  const { createCollection } = useMediaCollectionsState();
  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const handleCreate = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();

    const form = e.currentTarget.closest("form");
    const nameInput =
      form?.querySelector<HTMLInputElement>('input[name="name"]');
    const name = nameInput?.value;

    if (!name) {
      toast.error("Please enter a collection name");
      return;
    }
    createCollection(name).then((newCollection) => {
      if (!newCollection) {
        toast.error("Collection not created");
        return;
      }
      toast.success("Collection created successfully");
      onClose();
      nameInput!.value = "";
    });
  };

  return (
    <div
      className={`fixed inset-0 h-full w-full bg-black/40 flex items-center justify-center z-50 ${
        isCreateOpen ? "block" : "hidden"
      }`}
      onClick={handleOverlayClick}
    >
      <div className="bg-white rounded-lg shadow-lg py-8 w-full max-w-3xl px-6">
        <div className="text-lg font-semibold text-gray-900 mb-2">
          Create Collection
        </div>
        <form>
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
                className="shadow-sm py-3 px-2 outline-none border border-gray-200 block w-full sm:text-sm rounded-md font-light"
                placeholder=""
              />
            </div>
          </div>
          <div className="flex justify-end space-x-4 w-full my-3  pt-4">
            <button
              type="button"
              onClick={() => onClose()}
              className="px-4 py-2 h-12 border-teal-800 border text-green-900 rounded-full hover:bg-gray-100 w-full text-sm"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={(e) => handleCreate(e)}
              className="px-4 py-2 h-12 primary-800 border-teal-700 border text-white rounded-full hover:bg-teal-800 w-full text-sm"
            >
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateModal;
