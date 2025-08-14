"use client"

import { classNames } from '@/lib/util';
import { useMediaStore } from '@/states/zustand/editCreatives';
import Image from 'next/image';
import React from 'react'
import { FaCheck } from 'react-icons/fa';
import { PiTrash, PiVideo } from 'react-icons/pi';
import { RxCopy } from 'react-icons/rx';
import { TbPhotoSpark } from 'react-icons/tb';

const SingleMediaEdits = () => {

    const {editingInBulk, singleMediaItem, chosenIds, toggleSelection, setIsBulkEditVisible, toggleChosen, selectedId, removeMedia } = useMediaStore()

    const handleSelectBulkSelection = (id: number | string) => {
        const isCurrentlyChosen = chosenIds.includes(id);
        const newChosenIds = isCurrentlyChosen
          ? chosenIds.filter((chosenId) => chosenId !== id)
          : [...chosenIds, id];
        toggleChosen(id);
        setIsBulkEditVisible(newChosenIds.length > 2);
      };

      
  const handleToggleSelection = (id: number | string) => {
    toggleSelection(id);
  };
  return (
    <div>
        {(editingInBulk ? singleMediaItem?.MediaItem?.filter((item) => chosenIds.includes(item.id)) : singleMediaItem?.MediaItem)?.map((item) => (
        <div
          key={item.id}
          onClick={() => handleToggleSelection(item.id)}
          className={classNames(
            "flex items-center justify-between p-2 mb-2 rounded-md border-2 h-[72px] cursor-pointer",
            selectedId === item.id || chosenIds.includes(item.id) ? "bg-green-50 border-green-200" : "bg-white border-gray-200"
          )}
        >
          <div className="flex items-center gap-2">
            <button
            disabled={editingInBulk}
              onClick={(e) => {
                e.stopPropagation();
                handleSelectBulkSelection(item.id);
              }}
              className={`w-5 h-5 border ${chosenIds.includes(item.id) || item.isCompleted ? "bg-green-600" : "border-gray-300"} rounded flex items-center justify-center`}
            >
               <FaCheck className="text-white w-3 h-3" />
            </button>
            <div className="rounded flex items-center justify-center relative">
              {item.type === "image" ? (
                <Image
                  src={item.media}
                  alt={item.title}
                  className="rounded w-[50px] h-[50px] object-cover"
                  width={50}
                  height={50}
                />
              ) : (
                <video
                  src={item.media}
                  className="rounded w-[50px] h-[50px] object-cover"
                  muted
                  loop
                  autoPlay
                />
              )}
              <span className="text-white absolute left-0 top-0 w-full h-full bg-black/20 py-1 px-3 rounded-lg flex items-center gap-2 text-sm font-semibold z-10 flex items-center justify-center">
                <span className="bg-black/50 w-6 h-6 rounded-md flex items-center justify-center">
                  {item.type === "image" ? <TbPhotoSpark className="w-4 h-4" /> : <PiVideo className="w-4 h-4" />}
                </span>
              </span>
            </div>
            <span className="text-sm text-gray-700">{item.title}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                console.log(`Copy ${item.title}`);
              }}
              className="text-gray-600 text-lg hover:text-gray-600"
            >
              <RxCopy />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                removeMedia(item.id);
              }}
              className="text-gray-600 text-lg hover:text-gray-600"
            >
              <PiTrash />
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}

export default SingleMediaEdits