"use client";

import { classNames, generateNumericUUID } from '@/lib/util';
import { useMediaStore } from '@/states/zustand/editCreatives';
import Image from 'next/image';
import React, { useEffect, useState } from 'react';
import { FaCheck } from 'react-icons/fa';
import { IoAddOutline, IoClose } from 'react-icons/io5';
import { PiTrash, PiVideo } from 'react-icons/pi';
import { RxCopy } from 'react-icons/rx';
import { TbPhotoSpark } from 'react-icons/tb';
import { CarouselItem, MediaLibraryItem } from '@/app/dashboard/ads-creatives/data/interface';
import MediaUploadModal from './addMediaFlow/modal';

const CarouselMediaEdits = () => {
  const {
    editingInBulk,
    carouselMediaItem,
    chosenIds,
    toggleSelection,
    setIsBulkEditVisible,
    toggleChosen,
    selectedId,
    removeMedia,
    removeCarousel,
    addCarouselMediaItem,
    copyCarousel,
    setIsComplete,
  } = useMediaStore();

  const [openAddMedia, setOpenAddMedia] = useState(false);
  const [selectedCarouselId, setSelectedCarouselId] = useState<number | string | null>(null);
  const [deleteModeItems, setDeleteModeItems] = useState<(string | number)[]>([]);

  // Debugging logs
  useEffect(() => {
    console.log('Carousel Media Items:', carouselMediaItem);
    console.log('Delete Mode Items:', deleteModeItems);
  }, [carouselMediaItem, deleteModeItems]);

  const handleSelectBulkSelection = (id: number | string) => {
    const isCurrentlyChosen = chosenIds.includes(id);
    const newChosenIds = isCurrentlyChosen
      ? chosenIds.filter((chosenId) => chosenId !== id)
      : [...chosenIds, id];
    toggleChosen(id);
    setIsBulkEditVisible(newChosenIds.length > 2);
    console.log('Bulk Selection Updated:', newChosenIds);
  };

  const handleToggleSelection = (id: number | string) => {
    toggleSelection(id);
    console.log('Toggled Selection for ID:', id);
  };

  const handleAddMediaItem = (carouselId: number | string) => {
    const carousel = carouselMediaItem.find((item) => item.id === carouselId);
    if (!carousel) {
      console.warn(`Carousel with ID ${carouselId} not found.`);
      return;
    }
    setSelectedCarouselId(carouselId);
    setOpenAddMedia(true);
    console.log('Add Media Item triggered for Carousel ID:', carouselId);
  };

  const handleAddToCreative = (items: MediaLibraryItem[]) => {
    if (!selectedCarouselId) {
      console.warn('No carousel ID selected for adding media items.');
      return;
    }

    const carousel = carouselMediaItem.find((item) => item.id === selectedCarouselId);
    if (!carousel) {
      console.warn(`Carousel with ID ${selectedCarouselId} not found.`);
      return;
    }

    const currentItemCount = carousel.MediaItem.length;
    const newItemCount = items.length;
    if (currentItemCount + newItemCount > 10) {
      alert(`Cannot add ${newItemCount} items. Maximum of 10 media items allowed per carousel.`);
      return;
    }

    const transformedItems: CarouselItem[] = items.map((item) => ({
      id: `${Date.now()}-${generateNumericUUID()}`,
      type: item.type,
      headlines: '',
      descriptions: '',
      url: item.url,
      title: item.name,
      media: item.url,
      isCompleted: false,
      selected: false,
    }));

    addCarouselMediaItem(selectedCarouselId, transformedItems);
    setOpenAddMedia(false);
    setSelectedCarouselId(null);
    console.log('Added Media Items to Carousel ID:', selectedCarouselId);
  };

  const handleToggleDelete = (mediaItemId: string | number) => {
    console.log('Toggling Delete for Media Item ID:', mediaItemId);
    setDeleteModeItems((prev) =>
      prev.includes(mediaItemId) ? prev.filter((id) => id !== mediaItemId) : [...prev, mediaItemId]
    );
  };

  const handleDeleteMediaItem = (mediaItemId: string | number) => {
    console.log('Deleting Media Item ID:', mediaItemId);
    removeMedia(mediaItemId);
    setDeleteModeItems((prev) => prev.filter((id) => id !== mediaItemId));
  };

  const handleCloseDeleteMode = () => {
    console.log('Closing Delete Mode');
    setDeleteModeItems([]);
  };

  const displayItems = editingInBulk
    ? carouselMediaItem.filter((item) => chosenIds.includes(item.id))
    : carouselMediaItem;

  return (
    <div className="relative">
      {displayItems.map((item) => (
        <div
          key={item.id}
          className={classNames(
            'flex items-center justify-between mb-2 rounded-lg h-[72px] relative',
            selectedId === item.id || chosenIds.includes(item.id)
              ? 'bg-green-50 border-green-200 border-r-4 border-2 border-r-green-400'
              : 'bg-white border-gray-200 border-2',
              deleteModeItems.length > 0 ? 'bg-[#FFE6E8D9] border-red-200' :  ''
          )}
        >
          {
            deleteModeItems.length < 1 && <div className="absolute top-0 -right-0 z-20 w-12 h-5 bg-[#163E44] rounded-bl-xl rounded-tr-md flex items-center justify-center">
            <p className="text-white text-sm font-semibold">{item.MediaItem.length}/10</p>
          </div>
          }
          
          <div className="flex items-center gap-2 justify-between w-full pr-3">
            <div className="flex items-center gap-2">
              <div
                onClick={() => handleToggleSelection(item.id)}
                className={classNames(`h-[67px] rounded-l-md shadow-r-md w-8 border-r bg-white flex items-center justify-center cursor-pointer`,
                   deleteModeItems.length > 0 ? 'bg-[#FFE6E8D9] border-red-200' :  ''
                )}
              >
                <button
                  disabled={editingInBulk}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSelectBulkSelection(item.id);
                  }}
                  className={`w-5 h-5 border ${
                    chosenIds.includes(item.id) || item.isCompleted ? 'bg-green-600' : 'border-gray-300'
                  } rounded-md border-2 flex items-center justify-center`}
                >
                  <FaCheck className="text-white w-3 h-3" />
                </button>
              </div>
              <div className="flex-1 overflow-x-auto flex gap-2 items-center scroll-smooth scrollbar-hide">
                {item.MediaItem.map((mediaItem) => (
                  <div key={mediaItem.id} className="flex-shrink-0 rounded relative cursor-pointer">
                    {mediaItem.type === 'image' ? (
                      <Image
                        src={mediaItem.media}
                        alt={mediaItem.title}
                        className="rounded w-[50px] h-[50px] object-cover"
                        width={50}
                        height={50}
                      />
                    ) : (
                      <video
                        src={mediaItem.media}
                        className="rounded w-[50px] h-[50px] object-cover"
                        muted
                        loop
                        autoPlay
                      />
                    )}
                    <span className="text-white absolute left-0 top-0 w-full h-full bg-black/20 py-1 px-3 rounded-lg flex items-center gap-2 text-sm font-semibold z-10 flex items-center justify-center">
                      {deleteModeItems.includes(mediaItem.id) ? (
                        <span className="bg-black/50 w-6 h-6 rounded-md flex items-center justify-center">
                          <PiTrash className="w-4 h-4 text-red-500" />
                        </span>
                      ) : (
                        <span className="bg-black/50 w-6 h-6 rounded-md flex items-center justify-center">
                          {mediaItem.type === 'image' ? (
                            <TbPhotoSpark className="w-4 h-4" />
                          ) : (
                            <PiVideo className="w-4 h-4" />
                          )}
                        </span>
                      )}
                    </span>
                    {deleteModeItems.includes(mediaItem.id) && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteMediaItem(mediaItem.id);
                        }}
                        className="absolute inset-0 w-full h-full bg-transparent cursor-pointer z-20"
                        aria-label="Confirm Delete"
                      />
                    )}
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleDelete(mediaItem.id);
                      }}
                      className="absolute inset-0 cursor-pointer z-10"
                    />
                  </div>
                ))}
              </div>
            </div>
            {
              deleteModeItems.length < 1 &&  <div className="flex items-center gap-2">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleAddMediaItem(item.id);
                }}
                className="text-gray-600 text-lg hover:text-gray-600"
                title="Add Media Item"
              >
                <IoAddOutline size={24} />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  copyCarousel(item.id);
                }}
                className="text-gray-600 text-lg hover:text-gray-600"
                title="Copy Carousel"
              >
                <RxCopy />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  removeCarousel(item.id);
                }}
                className="text-gray-600 text-lg hover:text-gray-600"
                title="Delete Carousel"
              >
                <PiTrash />
              </button>
            </div>
            }
              {deleteModeItems.length > 0 && (
                <button
                  onClick={handleCloseDeleteMode}
                  className="bg-white rounded-full w-8 h-8 flex items-center justify-center z-30"
                  aria-label="Close Delete Mode"
                >
                  <IoClose size={16} />
                </button>
              )}
           
          </div>
        </div>
      ))}
      <MediaUploadModal
        isOpen={openAddMedia}
        onClose={() => {
          setOpenAddMedia(false);
          setSelectedCarouselId(null);
        }}
        onAddToCreative={handleAddToCreative}
        selectedFormate="carousel"
      />
    </div>
  );
};

export default CarouselMediaEdits;