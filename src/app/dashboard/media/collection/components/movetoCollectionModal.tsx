"use client";

import React, {
  Fragment,
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";
import { Dialog, Transition } from "@headlessui/react";
import { HiOutlineFolder } from "react-icons/hi";
import { CheckIcon } from "@heroicons/react/solid";
import { useSearchParams } from "next/navigation";
import { useMediaCollectionsState } from "@/api/context/MediaCollectionsContext";
import { ICollections } from "@/api/types";

export default function MoveToCollectionModal({
  isOpen,
  onClose,
  onMove,
  mediaIds,
  onSuccess,
}: {
  isOpen: boolean;
  onClose: () => void;
  onMove: (collectionName: string) => void;
  mediaIds: string[];
  onSuccess?: () => void;
}) {
  const searchParams = useSearchParams();
  const id: string = searchParams.get("id") ?? "";
  const hasFetchedRef = useRef(false);
  const { getCollections, moveToCollection } = useMediaCollectionsState();

  const [collections, setCollections] = React.useState<ICollections[]>([]);
  const [selectedCollection, setSelectedCollection] = useState<string | null>(
    null
  );
  const [filterText, setFilterText] = useState("");

  const fetchCollections = useCallback(
    async (force = false) => {
      if (hasFetchedRef.current && !force) return;
      if (!force) hasFetchedRef.current = true;

      try {
        const data = await getCollections();
        setCollections((prev) => [...(Array.isArray(data) ? data : [])]);
      } catch (err) {
        console.log("Failed to fetch collections:", err);
      }
    },
    [getCollections]
  );

  useEffect(() => {
    fetchCollections();
  }, [fetchCollections]);

  return (
    <Transition.Root show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <div className="fixed inset-0 bg-black bg-opacity-25" />
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <Dialog.Panel className="w-full max-w-6xl rounded-2xl bg-white p-6 shadow-xl">
            <Dialog.Title className="text-lg font-medium text-gray-900 mb-4">
              Move to
            </Dialog.Title>

            <input
              type="text"
              placeholder="Filter Collection"
              className="w-full p-2 border rounded-md mb-4"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
            />

            <div className="space-y-2 overflow-y-auto">
              {collections
                .filter((collection) =>
                  collection.name
                    .toLowerCase()
                    .includes(filterText.toLowerCase())
                )
                .map((collection, index) => {
                  const isSelected =
                    selectedCollection === collection.id.toString();
                  return (
                    <div
                      key={index}
                      className={`flex items-center justify-between p-4 rounded-lg cursor-pointer ${
                        isSelected ? "bg-green-50" : "bg-gray-100"
                      }`}
                      onClick={() =>
                        setSelectedCollection(collection.id.toString())
                      }
                    >
                      <div className="flex items-center gap-3">
                        <HiOutlineFolder
                          className={`w-6 h-6 ${
                            isSelected ? "text-green-700" : "text-gray-500"
                          }`}
                        />
                        <div>
                          <div className="font-medium">{collection.name}</div>
                          <div className="text-sm text-gray-500">
                            Created Since •{" "}
                            {new Date(
                              collection.createdAt
                            ).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                      {isSelected && (
                        <CheckIcon className="w-5 h-5 text-green-600" />
                      )}
                    </div>
                  );
                })}
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={onClose}
                className="px-4 py-2 rounded-full text-gray-700 bg-gray-100 hover:bg-gray-200"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (selectedCollection) {
                    moveToCollection(mediaIds, id, selectedCollection).then(
                      () => {
                        onMove(selectedCollection);
                        onClose();
                        onSuccess?.();
                      }
                    );
                  }
                }}
                disabled={selectedCollection === null}
                className={`px-4 py-2 rounded-full text-white ${
                  selectedCollection === null
                    ? "bg-gray-300 cursor-not-allowed"
                    : "bg-green-700 hover:bg-green-800"
                }`}
              >
                Move here
              </button>
            </div>
          </Dialog.Panel>
        </div>
      </Dialog>
    </Transition.Root>
  );
}
