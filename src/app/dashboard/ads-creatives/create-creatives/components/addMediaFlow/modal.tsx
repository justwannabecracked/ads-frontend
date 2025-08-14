"use client"

import type React from "react"

import { useState, useCallback } from "react"
import { Dialog, Transition, Tab, RadioGroup } from "@headlessui/react"
import { Fragment } from "react"
import { ArrowCircleDownIcon, ArrowCircleUpIcon, CheckCircleIcon, ChevronDownIcon, DotsCircleHorizontalIcon, SearchIcon } from "@heroicons/react/solid"
import { HiEllipsisHorizontal, HiEllipsisVertical } from "react-icons/hi2"
import { BsFunnel } from "react-icons/bs"
import { FiX } from "react-icons/fi"
import UploadSection from "./uploadSection"
import { SlMagnifier } from "react-icons/sl"
import { FaCheck, FaSortDown, FaSortUp } from "react-icons/fa"
import ModalFilters from "./ModalFilters"
import img from "../../../../../../../public/images/food.png"
import { LuDot } from "react-icons/lu"
import { MediaItem, MediaLibraryItem } from "../../../data/interface"
import { mockMediaItems } from "../../mockdata"

interface MediaUploadModalProps {
  isOpen: boolean
  onClose: () => void
  onAddToCreative: (selectedItems: MediaLibraryItem[]) => void
  selectedFormate: "single" | "carousel" | "flexible"
}

export default function MediaUploadModal({ isOpen, onClose, onAddToCreative, selectedFormate }: MediaUploadModalProps) {
  const [currentView, setCurrentView] = useState<"library" | "upload">("library")
  const [selectedTab, setSelectedTab] = useState(0)
  const [mediaItems, setMediaItems] = useState<MediaLibraryItem[]>(mockMediaItems)
  const [searchQuery, setSearchQuery] = useState("")

  const tabs = ["All assets", "Used assets", "Images", "Videos", "Collections"]
  const sidebarItems = [
    { name: "Media Library", active: currentView === "library" },
    { name: "Upload", active: currentView === "upload" },
    { name: "Connect to import", active: false },
    { name: "Facebook library", active: false },
  ]

  const selectedCount = mediaItems.filter((item) => item.selected).length
  const selectedItems = mediaItems.filter((item) => item.selected)
  const [isSelected, setIsSelected] = useState(false)

  const handleItemSelect = (itemId: string | number) => {
    setMediaItems((items) => items.map((item) => (item.id === itemId ? { ...item, selected: !item.selected } : item)))
  }

  const handleAddToCreative = () => {
   onAddToCreative(selectedItems)
  onClose()
  }


  const handleToggleSelected = () => {
    const newIsSelected = !isSelected
    setIsSelected(newIsSelected)
    setMediaItems((items) =>
      items.map((item) => ({ ...item, selected: newIsSelected }))
    )
  }



  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black bg-opacity-25" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="w-full max-w-7xl transform  rounded-lg bg-white shadow-xl transition-all min-h-[700px]">
                <div className=" w-full py-2">
                  <div className="flex items-center justify-between w-full px-6 py-4">
                    <div className="flex items-start gap-5 w-full">
                      <div className="relative w-[75%] border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500 focus:border-transparent h-10 flex items-center">
                        <SlMagnifier className="h-5 w-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-700" />
                        <input type="text" placeholder="Search assets" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10 rounded-md bg-transparent focus:border-none outline-none w-full text-sm text-black font-light placeholder:font-light placeholder:text-gray-700" />
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="flex gap-2 items-center w-1/2">
                          <div onClick={handleToggleSelected} className={`w-5 h-5 rounded-md flex items-center justify-center border-2 cursor-pointer ${isSelected
                              ? "bg-green-400 text-white border-green-500 "
                              : "bg-transparent text-gray-700 hover:bg-gray-100 border-gray-500 "
                            }`}
                          >
                            {isSelected && <FaCheck className="w-3 h-3" />}
                          </div>
                          {
                            isSelected ? <FaSortUp className="w-4 h-4 mt-2" /> : <FaSortDown className="w-4 h-4 -mt-2" />
                          }
                        </div>
                        <ModalFilters />
                      </div>
                    </div>
                    <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded border rounded-full">
                      <FiX className="h-5 w-5 text-gray-400" />
                    </button>
                  </div>
                  <div className="flex items-start border-t h-full">
                    {/* Sidebar */}
                    <div className="w-48 h-full">
                      <div className="py-4 px-6 space-y-4">
                        {sidebarItems.map((item) => (
                          <button
                            key={item.name}
                            onClick={() => {
                              if (item.name === "Media Library") setCurrentView("library")
                              if (item.name === "Upload") setCurrentView("upload")
                            }}
                            className={`w-full text-left px-3 py-2 rounded-full text-sm font-medium transition-colors flex items-center justify-center h-12 ${item.active ? "bg-teal-800 text-white" : "text-gray-700 hover:bg-gray-100"
                              }`}
                          >
                            {item.name}
                          </button>
                        ))}
                      </div>
                    </div>
                    {/* Main Content */}
                    <div className="flex-1 flex flex-col border-b border-l border-r p-5">
                      {/* Header */}
                      <div className="border-gray-100 bg-gray-100 p-1 rounded-full w-fit">
                        {currentView === "library" && (
                          <Tab.Group selectedIndex={selectedTab} onChange={setSelectedTab}>
                            <Tab.List className="flex space-x-1 rounded-full">
                              {tabs.map((tab) => (
                                <Tab
                                  key={tab}
                                  className={({ selected }) =>
                                    `px-4 py-2 text-sm font-medium focus:outline-none ${selected ? "bg-white text-black shadow-lg rounded-full" : "text-gray-700 hover:bg-gray-100"
                                    }`
                                  }
                                >
                                  {tab}
                                </Tab>
                              ))}
                            </Tab.List>
                          </Tab.Group>
                        )}
                      </div>

                      {/* Content Area */}
                      <div className="flex-1 overflow-y-auto p-4">
                        {currentView === "library" ? (
                          <div className="grid grid-cols-6 gap-4">
                            {mediaItems.map((item) => (
                              <div
                                key={item.id}
                                className="relative group cursor-pointer rounded-md shadow-md p-1  h-48 hover:border-gray-200 hover:border"
                                onClick={() => handleItemSelect(item.id)}
                              >
                                <div
                                  className="relative rounded-lg border-2 transition-all
                                      border-transparent hover"
                                >
                                  <img
                                    src={item.url || "/placeholder.svg"}
                                    alt={item.name}
                                    className="w-full h-24 object-cover rounded-md h-32"
                                  />
                                  <div
                                    onClick={() => handleItemSelect(item.id)}
                                    className={`absolute top-2 left-2 w-6 h-6 rounded-md flex items-center justify-center ${item.selected
                                        ? "bg-green-400 text-white border-2 border-white"
                                        : "bg-transparent text-gray-700 border border-white/50"
                                      }`}
                                  >
                                    {item.selected && <FaCheck className="w-3 h-3" />}
                                  </div>
                                </div>
                                <div className="mt-2 text-xs text-gray-600">
                                  <div className="flex w-full justify-between mb-1">
                                    <div className="truncate text-gray-800 font-medium text-sm">{item.name}</div>
                                    <button className="">
                                      <HiEllipsisVertical className="h-5 w-5 text-black" />
                                    </button>
                                  </div>
                                  <div className="flex">{item.size} <LuDot className="w-4 h-4" />{15.48} pm</div>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <UploadSection selectedFormate={selectedFormate} onClose={onClose} />
                        )}
                      </div>

                      {/* Footer */}
                      {
                        currentView === "library" ? (
                          <div className="border-t border-gray-200 p-4 flex items-center justify-between">
                            <div className="text-sm text-gray-800">
                              {selectedCount} asset{selectedCount !== 1 ? "s" : ""} selected
                            </div>
                            <div className="flex space-x-3">
                              <button
                                onClick={onClose}
                                className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-full"
                              >
                                Cancel
                              </button>
                              <button
                                onClick={handleAddToCreative}
                                disabled={currentView === "library" && selectedCount === 0}
                                className={`px-4 py-2 text-sm font-medium rounded-full h-12 ${currentView === "library" && selectedCount === 0
                                    ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                                    : "bg-teal-800 text-white hover:bg-teal-900"
                                  }`}
                              >
                                Add to Creative
                              </button>
                            </div>
                          </div>
                        ) : null
                      }
                    </div>
                  </div>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  )
}
