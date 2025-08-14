"use client";

import PrimaryButton from "@/components/atoms/buttons";
import { FaPlus } from "react-icons/fa";
import noMedia from "../../../../../../public/images/rafiki.png";
import Image from "next/image";
import {
  adCreative,
  CarouselItem,
  CarouselMediaItems,
  MediaItem,
  SingleMediaItems,
} from "../../data/interface";
import MediaList from "./EditMediaSource";
import { useMediaStore } from "@/states/zustand/editCreatives";
import { useState } from "react";
import MediaUploadModal from "./addMediaFlow/modal";
import { generateNumericUUID } from "@/lib/util";

interface MediaLibraryItem {
  id: string | number;
  name: string;
  size: string;
  duration?: string;
  url: string;
  type: "image" | "video";
  selected?: boolean;
}

const CenterContent = ({ isOpen }: { isOpen: boolean }) => {
  const {
    isBulkEditVisible,
    chosenIds,
    singleMediaItem,
    setSingleMediaItems,
    setCarouselMediaItems,
    carouselMediaItem,
  } = useMediaStore();

  const [openAddMedia, setOpenAddMedia] = useState(false);
  const [selectedFormat, setSelectedFormat] = useState<
    "single" | "carousel" | "flexible"
  >("single");

  const selectedCount = chosenIds.length;

  const handleOpenAddMediaModal = (
    item: "single" | "carousel" | "flexible"
  ) => {
    console.log("formayt", item);
    setOpenAddMedia(!openAddMedia);
    setSelectedFormat(item);
  };

  const handleAddToCreative = (items: MediaLibraryItem[]) => {
    if (selectedFormat === "single") {
      const transformedItems: MediaItem[] = items.map((item) => ({
        id: item.id,
        type: item.type,
        primaryText: [""],
        headlines: [""],
        descriptions: [""],
        cta: "",
        url: item.url,
        display: "",
        title: item.name,
        media: item.url,
        isCompleted: false,
      }));

      const singleMedia: SingleMediaItems = {
        id: Date.now() + generateNumericUUID(),
        format: "single",
        MediaItem: transformedItems,
      };

      console.log("transformedItems", transformedItems);
      setSingleMediaItems(singleMedia);
    } else if (selectedFormat === "carousel") {
      const transformedItems: CarouselItem[] = items.map((item) => ({
        id: item.id,
        type: item.type,
        headlines: "",
        descriptions: "",
        url: item.url,
        display: "",
        title: item.name,
        media: item.url,
        isCompleted: false,
      }));

      const carouselMedia: CarouselMediaItems = {
        id: Date.now() + generateNumericUUID(),
        format: "carousel",
        MediaItem: transformedItems,
        cta: "",
        primaryText: "",
        isCompleted: false,
      };

      console.log("transformedItems", transformedItems);
      setCarouselMediaItems(carouselMedia);
    }
  };

  return (
    <div
      className={`${
        isOpen ? "col-span-4" : "col-span-6"
      } min-h-screen rounded-lg border border-gray-100 shadow-md`}
    >
      <div className="w-full">
        <div className="bg-white h-16 px-3 flex items-center w-full justify-between">
          <h2 className="text-sm font-semibold">Media</h2>
          {isBulkEditVisible ? (
            <span className="text-sm text-gray-500">
              {selectedCount} selected media
            </span>
          ) : (
            <PrimaryButton
              variant="outline"
              classNames="text-xs"
              onClick={() => handleOpenAddMediaModal("single")}
              Icon={FaPlus}
              text={"Add Media"}
            />
          )}
        </div>

        {(singleMediaItem?.MediaItem?.length ?? 0) > 0 ||
        (carouselMediaItem?.length ?? 0) > 0 ? (
          <>
            <MediaList />
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-12 text-center p-6">
            <div className="w-24 h-24 bg-[#F6F6F7] rounded-lg flex items-center justify-center mb-4">
              <Image
                src={noMedia}
                alt="no media"
                className="w-24 h-24"
                width={100}
                height={100}
              />
            </div>

            <h3 className="lg:text-base text-sm font-medium mb-2">
              No Media Added Yet
            </h3>
            <p className="text-gray-600 mb-6 max-w-xs text-xs font-light">
              No assets yet. Start by{" "}
              <button
                className="text-green-700 underline"
                onClick={() => handleOpenAddMediaModal("single")}
              >
                uploading
              </button>{" "}
              or{" "}
              <button
                className="text-green-700 underline"
                onClick={() => handleOpenAddMediaModal("single")}
              >
                importing
              </button>{" "}
              images or videos to build your ad creatives
            </p>

            <PrimaryButton
              type={"add"}
              variant="outline"
              classNames="text-xs"
              onClick={() => handleOpenAddMediaModal("single")}
              Icon={FaPlus}
              text={"Add Media"}
            />
          </div>
        )}
      </div>

      <MediaUploadModal
        isOpen={openAddMedia}
        onClose={() => setOpenAddMedia(false)}
        onAddToCreative={handleAddToCreative}
        selectedFormate={selectedFormat}
      />
    </div>
  );
};

export default CenterContent;
