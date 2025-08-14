import { Dialog, Transition } from "@headlessui/react";
import { Fragment } from "react";
import { XIcon, ExclamationCircleIcon } from "@heroicons/react/outline";
import { useCommentState } from "@/api/context/CommentContext";

function VersionHistoryModal({
  open,
  setOpen,
  versionHistory,
}: {
  open: boolean;
  setOpen: (val: boolean) => void;
  versionHistory: any[];
}) {
  const { restoreMediaVersion } = useCommentState();

  const handleRestoreVersion = async (mediaId: string, versionId: string) => {
    await restoreMediaVersion(mediaId, versionId);
    setOpen(false);
  };

  return (
    <Transition appear show={open} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={() => setOpen(false)}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-200"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-150"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black bg-opacity-25" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 text-center">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-200"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-150"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="relative w-full h-4/5 max-w-4xl transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl transition-all">
                {/* Header */}
                <div className="flex justify-between items-center border-b pb-2">
                  <Dialog.Title className="text-lg font-medium text-gray-900">
                    Version history
                  </Dialog.Title>
                  <button
                    onClick={() => setOpen(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <XIcon className="h-5 w-5" />
                  </button>
                </div>

                {/* Alert box */}
                <div className="flex items-start mt-4 bg-red-50 text-red-700 border border-red-200 rounded-md p-3 space-x-2 text-sm">
                  <ExclamationCircleIcon className="h-5 w-5 mt-0.5" />
                  <p>
                    You have to replace a file to view updates of the version
                    history
                  </p>
                </div>

                <div className="mt-4 max-h-64 overflow-y-auto">
                  <ul className="relative border-l border-gray-200 pl-4">
                    {versionHistory?.length === 0 ? (
                      <li className="mb-6">
                        <div className="absolute -left-1.5 w-3 h-3 bg-gray-300 rounded-full"></div>
                        <p className="text-sm text-gray-500">No History</p>
                      </li>
                    ) : (
                      versionHistory?.map((version: any) => (
                        <li key={version.id} className="mb-6">
                          <div className="absolute -left-1.5 w-3 h-3 bg-gray-300 rounded-full"></div>
                          <p className="font-medium text-sm text-gray-800">
                            {version.type === "IMAGE_UPDATED"
                              ? "Updated the asset image"
                              : version.message || "Version update"}
                          </p>
                          <p className="text-xs text-gray-500">
                            {version.createdBy.firstName}{" "}
                            {version.createdBy.lastName} ·{" "}
                            {new Date(version.createdAt).toLocaleString()}
                          </p>

                          <button
                            onClick={() =>
                              handleRestoreVersion(
                                version.media.cmsId,
                                version.cmsVersionId
                              )
                            }
                            className="mt-2 text-teal-600 text-xs hover:underline"
                          >
                            Restore Version
                          </button>
                        </li>
                      ))
                    )}
                  </ul>
                </div>

                {/* Footer */}
                <div className="mt-4 flex justify-end">
                  <button
                    onClick={() => setOpen(false)}
                    className="px-4 py-1.5 rounded-md text-sm font-medium text-gray-600 border border-gray-300 hover:bg-gray-50"
                  >
                    Close
                  </button>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
}

export default VersionHistoryModal;
