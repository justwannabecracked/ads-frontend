"use client";
import { Disclosure, Listbox, Transition, Menu } from "@headlessui/react";
import { Fragment, useState, useEffect } from "react";
import { FaCheck, FaChevronDown, FaCopy, FaEdit, FaTrash } from "react-icons/fa";
import { AiOutlinePlus } from "react-icons/ai";
import { classNames, generateNumericUUID } from "@/lib/util";
import Image from "next/image";
import { PiTrash, PiVideo } from "react-icons/pi";
import { RxCopy } from "react-icons/rx";
import { TbPhotoSpark } from "react-icons/tb";
import { FiCheck, FiImage, FiVideo, FiTrash2, FiEdit3, FiX } from "react-icons/fi";
import { useMediaStore } from "@/states/zustand/editCreatives";
import { IoMdArrowDropdown } from "react-icons/io";
import AddMediaButton from "./AddMediaButton";
import MediaUploadModal from "./addMediaFlow/modal";
import { CarouselItem, CarouselMediaItems, MediaItem, MediaLibraryItem, SingleMediaItems } from "../../data/interface";
import Checkbox from "../../../../../../public/images/checkbox.png"
import SingleMediaEdits from "./singleMediaEdits";
import CarouselMediaEdits from "./CarouselMediaEdits";

const MediaList = () => {
  const {
    singleMediaItem,
    carouselMediaItem,
    selectedId,
    toggleSelection,
    addMedia,
    removeMedia,
    chosenIds,
    toggleChosen,
    isBulkEditVisible,
    setIsBulkEditVisible,
    editingInBulk,
    toggleEditingInBulk,
    setSingleMediaItems,
    setCarouselMediaItems,
    showConfirmation
  } = useMediaStore();

  const [openAddMedia, setOpenAddMedia] = useState(false)
  const [selectedFormat, setSelectedFormat] = useState<"single" | "carousel" | "flexible">("single")
  const handleOpenAddMediaModal = (item: "single" | "carousel" | "flexible") => {
    console.log("formayt", item)
    setOpenAddMedia(!openAddMedia)
    setSelectedFormat(item)
  }
 
  const handleAddToCreative = (items: MediaLibraryItem[]) => {
    if(selectedFormat === "single"){
     const transformedItems: MediaItem[] = items.map(item => ({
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
       isCompleted: false
     }));

     const singleMedia: SingleMediaItems = {
      id: Date.now() + generateNumericUUID(),
       format: "single",
       MediaItem: transformedItems
     }

     console.log("transformedItems", transformedItems)
     setSingleMediaItems(singleMedia);
     
    } else if(selectedFormat === "carousel"){

     const transformedItems: CarouselItem[] = items.map(item => ({
       id: item.id,
       type: item.type,
       headlines: "",
       descriptions: "",
       url: item.url,
       display: "",
       title: item.name,
       media: item.url,
       isCompleted: false
     }));

     const carouselMedia: CarouselMediaItems = {
      id: Date.now() + generateNumericUUID(),
       format: "carousel",
       MediaItem: transformedItems,
       cta: "",
       primaryText: "",
       isCompleted: false
     }

     console.log("transformedItems", transformedItems)
     setCarouselMediaItems(carouselMedia);

    }
   }

  const isAllSelected = chosenIds.length === singleMediaItem?.MediaItem.length;

  const handleSelectAll = (selectAll: boolean) => {
    if (selectAll) {
      const allIds = singleMediaItem?.MediaItem.map((item) => item.id);
      useMediaStore.setState({ chosenIds: allIds });
    } else {
      useMediaStore.setState({ chosenIds: [] });
    }
    if(singleMediaItem?.MediaItem) setIsBulkEditVisible(selectAll && singleMediaItem?.MediaItem.length > 2);
  };

  const handleSelectAllImages = () => {
    const imageIds = singleMediaItem?.MediaItem.filter((item) => item.type === "image").map((item) => item.id);
    useMediaStore.setState({ chosenIds: imageIds });
    if(imageIds) setIsBulkEditVisible(imageIds.length > 2);
  };

  const handleSelectAllVideos = () => {
    const videoIds = singleMediaItem?.MediaItem.filter((item) => item.type === "video").map((item) => item.id);
    useMediaStore.setState({ chosenIds: videoIds });
    if(videoIds) setIsBulkEditVisible(videoIds.length > 2);
  };

  const handleBulkDelete = () => {
    chosenIds.forEach((id) => removeMedia(id));
    useMediaStore.setState({ chosenIds: [] });
    setIsBulkEditVisible(false);
  };
 
  const handleBulkEdit = () => {
    console.log("bulk edit enabled");
    toggleEditingInBulk(true);
  };

  const handleClearSelection = () => {
    useMediaStore.setState({ chosenIds: [] });
    setIsBulkEditVisible(false);
  };


  return (
    <div className="w-full max-w-md rounded-lg p-2">
     {
      showConfirmation ? <>
        <div className="p-6 text-center mt-8">
          <Image
            src={Checkbox} // Replace with the actual image URL
            alt="Edits applied"
            width={70}
            height={70}
            className="mx-auto mb-4"
          />
          <h3 className="text-lg font-semibold text-gray-800 mb-5">Edits applied!</h3>
          <p className="text-sm text-gray-600">
            Your updated assets are now available in <strong>Single Edit mode</strong> for further refinement or publishing.
          </p>
        </div>
      </> : <>
          {isBulkEditVisible && !editingInBulk && (
          <div className="flex items-center justify-between mb-4 p-2 bg-white rounded-full">
            <div className="flex items-center gap-2 mb-2">
              <Menu as="div" className="relative inline-block text-left">
                <div>
                  <Menu.Button
                    className="flex items-center gap-1 px-2 py-1 text-sm text-gray-700 border-gray-300 rounded-md hover:bg-gray-100 focus:outline-none focus:ring-2 focus:border-none gap-2"
                  >
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelectAll(!isAllSelected);
                      }}
                      className={`w-4 h-4 ${isAllSelected ? "bg-green-600" : "border-gray-300"} rounded flex items-center justify-center border`}
                    >
                      {isAllSelected && <FaCheck className="text-white w-3 h-3" />}
                    </button>
                    <IoMdArrowDropdown className="w-4 h-5 text-gray-800" />
                  </Menu.Button>
                </div>
                <Transition
                  as={Fragment}
                  enter="transition ease-out duration-100"
                  enterFrom="transform opacity-0 scale-95"
                  enterTo="transform opacity-100 scale-100"
                  leave="transition ease-in duration-75"
                  leaveFrom="transform opacity-100 scale-100"
                  leaveTo="transform opacity-0 scale-95"
                >
                  <Menu.Items className="absolute left-0 mt-2 w-48 bg-white rounded-md shadow-lg border border-gray-200 focus:outline-none z-50">
                    <div className="py-1">
                      <Menu.Item>
                        {({ active }) => (
                          <button
                            onClick={() => handleSelectAll(true)}
                            className={classNames(
                              active ? "bg-gray-100 text-gray-900" : "text-gray-700",
                              "flex items-center w-full px-3 py-2 text-sm hover:bg-gray-100"
                            )}
                          >
                            <FiCheck className="w-4 h-4 mr-2" />
                            Select all
                          </button>
                        )}
                      </Menu.Item>
                      <Menu.Item>
                        {({ active }) => (
                          <button
                            onClick={handleSelectAllImages}
                            className={classNames(
                              active ? "bg-gray-100 text-gray-900" : "text-gray-700",
                              "flex items-center w-full px-3 py-2 text-sm hover:bg-gray-100"
                            )}
                          >
                            <FiImage className="w-4 h-4 mr-2" />
                            Select all images
                          </button>
                        )}
                      </Menu.Item>
                      <Menu.Item>
                        {({ active }) => (
                          <button
                            onClick={handleSelectAllVideos}
                            className={classNames(
                              active ? "bg-gray-100 text-gray-900" : "text-gray-700",
                              "flex items-center w-full px-3 py-2 text-sm hover:bg-gray-100"
                            )}
                          >
                            <FiVideo className="w-4 h-4 mr-2" />
                            Select all videos
                          </button>
                        )}
                      </Menu.Item>
                    </div>
                  </Menu.Items>
                </Transition>
              </Menu>
            </div>
            <div className="flex items-center gap-2">
              <>
                <button
                  onClick={handleBulkDelete}
                  className="p-1 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-full w-7 h-7 flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-red-500"
                  title="Delete selected"
                >
                  <FiTrash2 className="w-4 h-4 text-black" />
                </button>
                <button
                  onClick={handleBulkEdit}
                  className="flex items-center gap-1 px-3 py-1 bg-teal-600 text-white rounded-full h-9 primary-800 hover:bg-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-1 text-xs"
                >
                  Edit in bulk
                  <FiEdit3 className="w-3 h-3" />
                </button>
              </>
              <button
                onClick={handleClearSelection}
                className="p-1 text-gray-500 hover:text-gray-700 bg-gray-100 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-500 rounded-full w-7 h-7 flex items-center justify-center"
                title="Clear selection"
              >
                <FiX size={35} className="text-black text-2xl" />
              </button>
            </div>
          </div>
        )}
        <SingleMediaEdits />
       <CarouselMediaEdits /> 
      <AddMediaButton onClick={(format) => handleOpenAddMediaModal(format as "single" | "carousel" | "flexible")} />
      </>
     }

      <MediaUploadModal
                isOpen={openAddMedia}
                onClose={() => setOpenAddMedia(false)}
                onAddToCreative={handleAddToCreative}
                selectedFormate={selectedFormat}
      />
    </div>
  );
};

export default MediaList;