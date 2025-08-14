"use client";
import React, { useEffect, useCallback, useRef } from "react";
import Folder from "./item";
import Image from "next/image";
import media from "../../../../../public/images/collection-state.png";
import { useMediaCollectionsState } from "@/api/context/MediaCollectionsContext";
import CreateModal from "./components/createModal";
import { ICollections } from "@/api/types";

export interface CollectionProps {
  isCreateOpen: boolean;
  setIsCreateOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const Collection: React.FC<CollectionProps> = ({
  isCreateOpen,
  setIsCreateOpen,
}) => {
  const { getCollections } = useMediaCollectionsState();
  const hasFetchedRef = useRef(false);
  const [collections, setCollections] = React.useState<ICollections[]>([]);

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

  const handleModalClose = useCallback(() => {
    fetchCollections(true);
    setIsCreateOpen(false);
  }, [fetchCollections]);

  useEffect(() => {
    fetchCollections();
  }, [fetchCollections]);

  return (
    <div className="p-4 min-h-screen w-full my-4">
      {collections.length === 0 ? (
        <div className="flex flex-col items-center justify-center text-center">
          <Image
            src={media}
            alt="No folders"
            width={500}
            height={500}
            className="mb-4"
          />
          <h1 className="text-gray-800 text-xl font-bold py-2">
            No Collections Yet
          </h1>
          <p className="text-gray-500 my-2">
            Organize your media into collections to keep
            <br /> your workspace tidy and easy to navigate.
          </p>
        </div>
      ) : (
        <div className="flex w-full flex-wrap gap-5">
          {collections.map((collection, index) => (
            <div key={collection.id} className="w-[30%]">
              <Folder
                name={collection.name}
                id={collection.id}
                reference={collection.reference}
                onChange={() => fetchCollections(true)}
              />
            </div>
          ))}
        </div>
      )}

      <CreateModal isCreateOpen={isCreateOpen} onClose={handleModalClose} />
    </div>
  );
};

export default Collection;
