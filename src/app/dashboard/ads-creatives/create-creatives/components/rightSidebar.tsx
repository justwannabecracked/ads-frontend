"use client";
import { Listbox, Menu, RadioGroup, Transition } from "@headlessui/react";
import { Dispatch, Fragment, SetStateAction, useState, useEffect } from "react";
import { BsDownload } from "react-icons/bs";
import { FaBookmark, FaChevronDown, FaChevronRight, FaChevronLeft, FaComment, FaExclamationTriangle, FaExpand, FaHeart, FaPaperPlane, FaSync, FaUsers } from "react-icons/fa";
import { FiFacebook } from "react-icons/fi";
import { HiOutlineDotsHorizontal, HiOutlineDotsVertical } from "react-icons/hi";
import { MdFileDownload } from "react-icons/md";
import Image from "next/image";
import { adCreative, MediaItem, CarouselMediaItems } from "../../data/interface";
import { useMediaStore } from "@/states/zustand/editCreatives";

function classNames(...classes: string[]) {
  return classes.filter(Boolean).join(" ");
}

const placements = [
  { id: "all", label: "All 7 placements", icon: null },
  { id: "audience-network", label: "Audience Network native, banner and interstitial", icon: "facebook" },
  { id: "audience-network-rewarded", label: "Audience Network rewarded videos", icon: "facebook" },
  { id: "facebook-reels", label: "Facebook Reels", icon: "facebook" },
  { id: "facebook-stories", label: "Facebook Stories", icon: "facebook" },
  { id: "instagram-reels", label: "Instagram Reels", icon: "instagram" },
  { id: "instagram-stories", label: "Instagram Stories", icon: "instagram" },
  { id: "messenger", label: "Messenger", icon: "messenger" },
];

const RightSideBar = ({
  setIsPerformanceModalOpen,
  isOpen,
  currentAdCreative,
  selectedItem,
}: {
  setIsPerformanceModalOpen: Dispatch<SetStateAction<boolean>>;
  isOpen: boolean;
  currentAdCreative: adCreative;
  selectedItem?: MediaItem | CarouselMediaItems;
}) => {
  const { showPreview, carouselMediaItem } = useMediaStore();
  const [selectedPlacement, setSelectedPlacement] = useState(placements[0]);
  const [preview, setPreview] = useState(1); // 1: Portrait, 2: Landscape, 3: Square
  const [currentCarouselIndex, setCurrentCarouselIndex] = useState(0);

  const handleSelectPreview = (item: number) => {
    setPreview(item);
  };

  // Check if selectedItem is a carousel
  const isCarousel = selectedItem && 'MediaItem' in selectedItem && Array.isArray(selectedItem.MediaItem);
  const carouselItems = isCarousel ? (selectedItem as CarouselMediaItems).MediaItem : [];
  
  const canShowPreview = showPreview && selectedItem?.isCompleted;

  // Reset carousel index when selectedItem changes
  useEffect(() => {
    setCurrentCarouselIndex(0);
  }, [selectedItem?.id]);

  // Keyboard navigation for carousel
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!isCarousel || carouselItems.length <= 1) return;
      
      if (event.key === 'ArrowLeft') {
        handlePrevCarouselItem();
      } else if (event.key === 'ArrowRight') {
        handleNextCarouselItem();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isCarousel, carouselItems.length]);

  const handleNextCarouselItem = () => {
    if (isCarousel && carouselItems.length > 0) {
      setCurrentCarouselIndex((prev) => (prev + 1) % carouselItems.length);
    }
  };

  const handlePrevCarouselItem = () => {
    if (isCarousel && carouselItems.length > 0) {
      setCurrentCarouselIndex((prev) => (prev - 1 + carouselItems.length) % carouselItems.length);
    }
  };

  // Define preview dimensions based on orientation
  const getPreviewStyles = () => {
    switch (preview) {
      case 1: // Portrait (9:16)
        return {
          container: "w-[200px] h-[406px] mx-auto", // 9:16 aspect ratio
          media: "w-full h-[300px] object-cover rounded-t-xl", // Media takes most of the height
          textContainer: "p-2 w-full bg-white",
        };
      case 2: // Landscape (16:9)
        return {
          container: "w-[356px] h-[245px] mx-auto", // 16:9 aspect ratio
          media: "w-full h-[140px] object-cover rounded-t-xl", // Media adjusted for landscape
          textContainer: "p-2 w-full bg-white",
        };
      case 3: // Square (1:1)
        return {
          container: "w-[300px] h-[300px] mx-auto", // 1:1 aspect ratio
          media: "w-full h-[190px] object-cover rounded-t-xl", // Media fits square
          textContainer: "p-2 w-full bg-white",
        };
      default:
        return {
          container: "w-[200px] h-[356px] mx-auto",
          media: "w-full h-[300px] object-cover rounded-t-xl",
          textContainer: "p-2 w-full bg-white",
        };
    }
  };

  const previewStyles = getPreviewStyles();

  // Get current item to display
  const getCurrentDisplayItem = () => {
    if (isCarousel && carouselItems.length > 0) {
      return carouselItems[currentCarouselIndex];
    }
    return selectedItem as MediaItem;
  };

  const currentDisplayItem = getCurrentDisplayItem();

  // Debug logging
  useEffect(() => {
    console.log("RightSidebar Debug:", {
      showPreview,
      selectedItem: selectedItem?.id,
      selectedItemType: selectedItem ? (isCarousel ? 'carousel' : 'single') : 'none',
      isCarousel,
      carouselItemsLength: carouselItems.length,
      currentCarouselIndex,
      canShowPreview,
      currentDisplayItem: currentDisplayItem?.id,
      selectedItemIsCompleted: selectedItem?.isCompleted,
    });
  }, [showPreview, selectedItem, isCarousel, carouselItems.length, currentCarouselIndex, canShowPreview, currentDisplayItem, selectedItem?.isCompleted]);

  return (
    <div className={`${isOpen ? "col-span-4" : "col-span-4"} flex items-start bg-white rounded-r-lg border-r border-gray-200 justify-between -ml-2`}>
      <div className="w-full">
        <div className="flex items-center justify-between mb-4 border-b pb-3 p-4 shadow-sm">
          <div className="flex items-center gap-7">
            <h3 className="font-normal text-gray-700 text-sm">Preview</h3>
            <div className="flex gap-3 items-center">
              <div
                className={`${preview === 1 ? "bg-[#1FC16B1A] w-6" : ""} cursor-pointer h-6 flex items-center justify-center`}
                title="Portrait (9:16)"
              >
                <div
                  onClick={() => handleSelectPreview(1)}
                  className={`w-3 h-5 border-2 ${preview === 1 ? "border-[#2F6469]" : "border-[#363636]"} rounded-sm`}
                ></div>
              </div>
              <div
                className={`${preview === 2 ? "bg-[#1FC16B1A] w-7" : ""} cursor-pointer h-6 flex items-center justify-center`}
                title="Landscape (16:9)"
              >
                <div
                  onClick={() => handleSelectPreview(2)}
                  className={`w-5 h-3 border-2 ${preview === 2 ? "border-[#2F6469]" : "border-[#363636]"} rounded-sm`}
                ></div>
              </div>
              <div
                className={`${preview === 3 ? "bg-[#1FC16B1A] w-6" : ""} cursor-pointer h-6 flex items-center justify-center`}
                title="Square (1:1)"
              >
                <div
                  onClick={() => handleSelectPreview(3)}
                  className={`w-4 h-4 border-2 ${preview === 3 ? "border-[#2F6469]" : "border-[#363636]"} rounded-sm`}
                ></div>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Menu as="div" className="relative">
              <Menu.Button className="p-1 text-gray-500 hover:bg-gray-100 rounded-md border border-gray-200">
                <HiOutlineDotsVertical className="w-4 h-4" />
              </Menu.Button>
              <Transition
                as={Fragment}
                enter="transition ease-out duration-100"
                enterFrom="transform opacity-0 scale-95"
                enterTo="transform opacity-100 scale-100"
                leave="transition ease-in duration-75"
                leaveFrom="transform opacity-100 scale-100"
                leaveTo="transform opacity-0 scale-95"
              >
                <Menu.Items className="absolute right-0 z-10 mt-2 w-48 origin-top-right rounded-md bg-white py-1 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
                  <Menu.Item>
                    {({ active }) => (
                      <button
                        className={classNames(
                          active ? "bg-gray-100" : "",
                          "flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700"
                        )}
                      >
                        <FaExpand className="w-4 h-4" />
                        Expand view
                      </button>
                    )}
                  </Menu.Item>
                  <Menu.Item>
                    {({ active }) => (
                      <button
                        className={classNames(
                          active ? "bg-gray-100" : "",
                          "flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700"
                        )}
                      >
                        <FaSync className="w-4 h-4" />
                        Refresh
                      </button>
                    )}
                  </Menu.Item>
                  <Menu.Item>
                    {({ active }) => (
                      <button
                        className={classNames(
                          active ? "bg-gray-100" : "",
                          "flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700"
                        )}
                      >
                        <FaExclamationTriangle className="w-4 h-4" />
                        Report a problem
                      </button>
                    )}
                  </Menu.Item>
                </Menu.Items>
              </Transition>
            </Menu>
          </div>
        </div>

        <div className="mb-4 px-4">
          <Listbox value={selectedPlacement} onChange={setSelectedPlacement}>
            <div className="relative w-full">
              <Listbox.Button className="relative w-full cursor-default rounded-md border border-gray-100 bg-white py-2 pl-3 pr-10 text-left shadow-sm focus:border-green-800 focus:outline-none focus:ring-1 focus:ring-green-700 sm:text-sm h-11">
                <span className="block truncate">{selectedPlacement.label}</span>
                <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2">
                  <FaChevronDown className="h-4 w-4 text-gray-400 cursor-pointer" />
                </span>
              </Listbox.Button>
              <Transition
                as={Fragment}
                leave="transition ease-in duration-100"
                leaveFrom="opacity-100"
                leaveTo="opacity-0"
              >
                <Listbox.Options className="absolute z-50 mt-12 max-h-60 w-full overflow-auto custom-scrollbar rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
                  <RadioGroup value={selectedPlacement} onChange={setSelectedPlacement}>
                    {placements.map((placement) => (
                      <RadioGroup.Option key={placement.id} value={placement}>
                        {({ checked }) => (
                          <div className="flex items-center space-x-2 p-2 hover:bg-gray-50">
                            <div
                              className={classNames(
                                "w-4 h-4 rounded-full border-2 flex items-center justify-center",
                                checked ? "border-green-800" : "border-gray-300"
                              )}
                            >
                              {checked && <div className="w-3 h-3 bg-white-800 rounded-full"></div>}
                            </div>
                            <label className="flex items-start gap-2 flex-1 text-xs sm:text-[13px] cursor-pointer">
                              {placement.icon && (
                                <div className="w-4 h-4 border-2 border-black rounded-full flex items-center justify-center">
                                  <FiFacebook fill="black" className="text-white text-xs italic" />
                                </div>
                              )}
                              {placement.label}
                            </label>
                          </div>
                        )}
                      </RadioGroup.Option>
                    ))}
                  </RadioGroup>
                </Listbox.Options>
              </Transition>
            </div>
          </Listbox>
        </div>

        <div className="border min-h-12 m-4 rounded-lg">
          <div className="bg-gray-100 rounded-t-lg p-4 mb-4">
            <div className="text-center text-gray-600 mb-2">
              <p className="text-sm font-medium">{selectedPlacement.label.includes("Instagram") ? "Instagram" : "Facebook"}</p>
            </div>
          </div>
          <div className="bg-white rounded-lg py-3 px-4 mb-4">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-green-800 rounded-full flex items-center justify-center">
                <span className="text-green-400 text-lg font-medium">V</span>
              </div>
              <div className="flex-1">
                <div className="font-medium text-sm">Vet Mart</div>
                <div className="text-xs text-gray-500">Sponsored</div>
              </div>
              <button className="p-1 text-gray-400 hover:text-gray-600">
                <HiOutlineDotsHorizontal className="w-4 h-4" />
              </button>
            </div>
          </div>

          {canShowPreview && currentDisplayItem ? (
            <div className="relative">
              {/* Carousel Navigation Indicators */}
              {isCarousel && carouselItems.length > 1 && (
                <div className="flex items-center justify-between px-4 mb-2">
                  <button
                    onClick={handlePrevCarouselItem}
                    className="p-2 text-gray-600 hover:text-green-800 rounded-full hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={currentCarouselIndex === 0}
                    title="Previous item (←)"
                  >
                    <FaChevronLeft className="w-3 h-3" />
                  </button>
                  
                  <div className="flex gap-1">
                    {carouselItems.map((_, index) => (
                      <button
                        key={index}
                        onClick={() => setCurrentCarouselIndex(index)}
                        className={classNames(
                          "w-2 h-2 rounded-full transition-all duration-200 hover:scale-125",
                          index === currentCarouselIndex ? "bg-green-800 scale-110" : "bg-gray-300 hover:bg-gray-400"
                        )}
                        title={`Go to item ${index + 1}`}
                      />
                    ))}
                  </div>
                  
                  <button
                    onClick={handleNextCarouselItem}
                    className="p-2 text-gray-600 hover:text-green-800 rounded-full hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={currentCarouselIndex === carouselItems.length - 1}
                    title="Next item (→)"
                  >
                    <FaChevronRight className="w-3 h-3" />
                  </button>
                </div>
              )}

              <div className={`${previewStyles.container} rounded-xl flex flex-col items-center justify-between relative border border-gray-200 group cursor-pointer`}>
                <div className="absolute h-full top-0 left-0 w-full hidden group-hover:flex rounded-2xl bg-green-800/20"></div>
                
                {currentDisplayItem.type === "image" ? (
                  <Image
                    src={currentDisplayItem.media}
                    alt={currentDisplayItem.title}
                    className={previewStyles.media}
                    width={parseInt(previewStyles.container.match(/w-(\d+)/)?.[1] || "200")}
                    height={parseInt(previewStyles.media.match(/h-(\d+)/)?.[1] || "300")}
                  />
                ) : (
                  <video
                    src={currentDisplayItem.media}
                    className={previewStyles.media}
                    muted
                    loop
                    autoPlay
                  />
                )}
                
                <div className={previewStyles.textContainer}>
                  {/* For carousel, use the carousel's primary text, for single use the item's */}
                  <p className="text-xs font-medium text-gray-800 truncate">
                    {isCarousel 
                      ? (selectedItem as CarouselMediaItems).primaryText || "Primary Text"
                      : (currentDisplayItem as MediaItem).primaryText?.[0] || "Primary Text"
                    }
                  </p>
                  <p className="text-xs text-gray-600 mt-1 truncate">
                    {currentDisplayItem.headlines || "Headline"}
                  </p>
                  <p className="text-xs text-gray-500 mt-1 truncate">
                    {currentDisplayItem.descriptions || "Description"}
                  </p>
                </div>
                
                <div className="w-full bg-green-800/90 shadow-t-md px-3 opacity-0 group-hover:opacity-100 transition-opacity ease-in-all duration-500 py-3 absolute bottom-0 rounded-b-xl">
                  <button className="flex items-center justify-between w-full text-green-100 hover:text-green-800 font-medium text-sm">
                    {isCarousel 
                      ? (selectedItem as CarouselMediaItems).cta || "Learn more"
                      : (currentDisplayItem as MediaItem).cta || "Learn more"
                    }
                    <FaChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Carousel Item Counter */}
              {isCarousel && carouselItems.length > 1 && (
                <div className="text-center mt-2 text-xs text-gray-500 bg-gray-50 py-1 px-2 rounded-full mx-auto w-fit">
                  <span className="font-medium text-green-800">{currentCarouselIndex + 1}</span>
                  <span className="text-gray-400"> of </span>
                  <span className="font-medium">{carouselItems.length}</span>
                  <span className="text-gray-400 ml-1">• Use ← → keys or click dots to navigate</span>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500 bg-gray-100 mx-4 rounded-t-xl min-h-72 flex flex-col items-center justify-center relative">
              <div className="w-[70%] mx-auto">
                <div className="w-12 h-12 bg-gray-100 rounded-full mx-auto mb-3 flex items-center justify-center">
                  <FaUsers className="w-6 h-6" />
                </div>
                <p className="font-medium mb-1 text-black">No preview available yet</p>
                <p className="text-xs">Complete the form to display preview</p>
              </div>
              <div className="absolute bottom-3 left-3 w-[90%]">
                <button className="flex items-center justify-between w-full text-green-800 hover:text-green-800 font-medium text-sm">
                  Learn more
                  <FaChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Social Interaction Buttons */}
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-2">
              <button className="p-1 text-gray-600 hover:text-red-500">
                <FaHeart className="w-4 h-4" />
              </button>
              <button className="p-1 text-gray-600 hover:text-green-800">
                <FaComment className="w-4 h-4" />
              </button>
              <button className="p-1 text-gray-600 hover:text-green-800">
                <FaPaperPlane className="w-4 h-4" />
              </button>
            </div>
            <button className="p-1 text-gray-600 hover:text-gray-800">
              <FaBookmark className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
      <button
        onClick={() => setIsPerformanceModalOpen(true)}
        className="h-[80vh] w-7 cursor-pointer bg-slate-800 hover:bg-slate-700 transition-colors flex flex-col items-center justify-center rounded-lg shadow-lg relative"
      >
        <span className="absolute top-10">
          <MdFileDownload size={20} fill="white" className="rotate-90" />
        </span>
        <div className="transform -rotate-90 whitespace-nowrap">
          <span className="text-white text-sm font-medium tracking-wide">Ad Elements and Performance</span>
        </div>
      </button>
    </div>
  );
};

export default RightSideBar;