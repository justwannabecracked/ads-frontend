"use client";
import { useAdCreativeStore } from "@/states/zustand/adCreatives";
import { useMediaStore } from "@/states/zustand/editCreatives";
import { Dispatch, SetStateAction, useEffect } from "react";
import { FaChevronRight, FaEdit } from "react-icons/fa";
import { LuPencil } from "react-icons/lu";
import { RxLayers } from "react-icons/rx";

const steps = [
  { id: "media-upload", label: "Media upload", active: true },
  { id: "about-ad", label: "About Ad", active: false },
  { id: "ad-copy", label: "setup", active: false },
  { id: "destination", label: "Destination", active: false },
  { id: "review", label: "Review", active: false },
];

const SubHeader = ({
  editMode,
  setEditMode,
  classNames,
}: {
  editMode: string;
  setEditMode: Dispatch<SetStateAction<string>>;
  classNames: any;
}) => {
  const { editingInBulk, chosenIds, toggleEditingInBulk, singleMediaItem, carouselMediaItem, selectedId, setShowPreview } = useMediaStore();

  // Calculate total media items count
  const singleMediaCount = singleMediaItem?.MediaItem?.length || 0;
  const carouselMediaCount = carouselMediaItem?.length || 0;
  const totalMediaCount = singleMediaCount + carouselMediaCount;

  // Determine if the selected item(s) are complete
  const hasCompletedItem = editingInBulk
    ? chosenIds.length > 0 && chosenIds.every((id) => {
        // Check in single media items
        const singleItem = singleMediaItem?.MediaItem?.find((item) => item.id === id);
        if (singleItem) return singleItem.isCompleted === true;
        
        // Check in carousel media items
        const carouselItem = carouselMediaItem?.find((item) => item.id === id);
        return carouselItem?.isCompleted === true;
      })
    : selectedId
      ? (() => {
          // Check in single media items first
          const singleItem = singleMediaItem?.MediaItem?.find((item) => item.id === selectedId);
          if (singleItem) return singleItem.isCompleted === true;
          
          // Check in carousel media items
          const carouselItem = carouselMediaItem?.find((item) => item.id === selectedId);
          return carouselItem?.isCompleted === true;
        })()
      : false;

  // Debug logging
  useEffect(() => {
    console.log("SubHeader Debug:", {
      editingInBulk,
      selectedId,
      chosenIds,
      hasCompletedItem,
      singleMediaItem: singleMediaItem?.MediaItem?.map(item => ({ id: item.id, isCompleted: item.isCompleted })),
      carouselMediaItem: carouselMediaItem?.map(item => ({ id: item.id, isCompleted: item.isCompleted })),
    });
  }, [editingInBulk, selectedId, chosenIds, hasCompletedItem, singleMediaItem, carouselMediaItem]);

  // Sync editMode with editingInBulk
  useEffect(() => {
    setEditMode(editingInBulk ? "bulk" : "single");
  }, [editingInBulk, setEditMode]);

  const handleProceedToReview = () => {
    if (hasCompletedItem) {
      setShowPreview(true); // Trigger preview
    }
  };

  return (
    <div className="bg-[#F3F1F1] pr-4 pl-10 py-3 w-full">
      <div className="flex items-center justify-between w-full">
        <div className="flex items-center gap-2 bg-[#E9E9E9] border p-1 rounded-full">
          <button
            disabled={editingInBulk}
            onClick={() => {
              setEditMode("single");
              toggleEditingInBulk(false);
            }}
            className={classNames(
              "flex items-center gap-2 px-3 h-10 text-xs rounded-full",
              editMode === "single" ? "bg-white text-[#222222]" : "text-[#606060] hover:bg-gray-200"
            )}
          >
            <span className="flex items-center">
              <LuPencil className="w-4 h-4 text-gray-080" />
              <span className="-ml-2 font-light">_</span>
            </span>
            Single edit ({totalMediaCount} media)
          </button>
          <button
            disabled={editingInBulk}
            onClick={() => {
              setEditMode("bulk");
              toggleEditingInBulk(true);
            }}
            className={classNames(
              "flex items-center gap-2 px-3 h-10 text-xs rounded-full",
              editMode === "bulk" ? "bg-white text-[#222222]" : "text-[#606060] hover:bg-gray-200"
            )}
          >
            <RxLayers size={18} />
            Bulk edit ({editingInBulk ? chosenIds.length : 0} media)
          </button>
        </div>
        
        {/* Media Count Debug Info - Remove in production */}
        <div className="text-xs text-gray-500 hidden">
          Single: {singleMediaCount} | Carousel: {carouselMediaCount} | Total: {totalMediaCount}
        </div>
        
        {/* Proceed to Review Button */}
        <button
          onClick={handleProceedToReview}
          disabled={!hasCompletedItem}
          className={classNames(
            "px-4 py-2 rounded-full font-medium",
            hasCompletedItem ? "bg-teal-800 text-white" : "bg-gray-300 text-gray-600"
          )}
        >
          Proceed to review
        </button>
      </div>
    </div>
  );
};

export default SubHeader;









{/* <div className="flex items-center justify-end">
          {updatedSteps.map((step, index) => (
            <div
              key={step.id}
              className={classNames(
                "px-3 py-3 text-xs font-medium clip",
                step.active ? "primary-800 text-white" : "bg-gray-300 text-gray-600",
                index === 0 ? "rounded-l" : "",
                index === steps.length - 1 ? "rounded-r" : ""
              )}
            >
              <span className="pl-2">{step.label}</span>
            </div>
          ))}
        </div> */}