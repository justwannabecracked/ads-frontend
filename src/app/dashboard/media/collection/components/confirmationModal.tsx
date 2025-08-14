"use client";

import { Dialog, Transition } from "@headlessui/react";
import { ExclamationIcon } from "@heroicons/react/solid";
import { Fragment } from "react";
import { useSearchParams } from "next/navigation";
import { useMediaCollectionsState } from "@/api/context/MediaCollectionsContext";

export default function ConfirmActionModal({
  isOpen,
  onClose,
  title,
  message,
  confirmText,
  onSuccess,
  mediaIds,
  collectionId,
  actionType,
}: {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  message: string;
  confirmText: string;
  onSuccess: () => void;
  mediaIds: string[];
  collectionId: string;
  actionType: "remove" | "delete";
}) {
  const searchParams = useSearchParams();
  const id: string = searchParams.get("id") ?? "";
  const { removeFromCollections } = useMediaCollectionsState();

  const handleConfirm = async () => {
    try {
      await removeFromCollections(id, mediaIds);
      onSuccess();
      onClose();
    } catch (err) {
      console.log("Remove/Delete error:", err);
    }
  };

  return (
    <Transition.Root show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <div className="fixed inset-0 bg-black bg-opacity-25" />
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <Dialog.Panel className="w-full max-w-3xl rounded-xl bg-white p-6 shadow-xl">
            <div className="flex items-center mb-4">
              <div className="flex items-center justify-center w-10 h-10 rounded-full bg-red-100 mr-3">
                <ExclamationIcon className="w-6 h-6 text-red-600" />
              </div>
              <Dialog.Title className="text-lg font-semibold text-gray-900">
                {title}
              </Dialog.Title>
            </div>

            <div className="mt-3 py-6 text-sm text-gray-600">{message}</div>

            <div className="flex justify-end gap-3  py-4">
              <button
                onClick={onClose}
                className="px-4 py-2 rounded-full text-gray-700 bg-gray-100 hover:bg-gray-200"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirm}
                className="px-4 py-2 rounded-full bg-red-600 text-white hover:bg-red-700"
              >
                {confirmText}
              </button>
            </div>
          </Dialog.Panel>
        </div>
      </Dialog>
    </Transition.Root>
  );
}
