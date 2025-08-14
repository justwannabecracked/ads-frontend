"use client"

import { Menu, Transition } from "@headlessui/react"
import { Fragment } from "react"
import { HiOutlineDotsVertical, HiOutlinePencil } from "react-icons/hi"
import Image from "next/image"
import { CreativeKit } from "../data/creative"


export function CreativeKitCard({ kit }: {kit: CreativeKit}) {
  return (
    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
      {/* Header */}
      <div className="p-4 pb-0 ">
        <div className="flex items-center justify-between mb-3 border-b border-gray-100 pb-1">
        <input
  type="checkbox"
  className="h-5 w-5 rounded border-gray-300 text-green-600 focus:ring-green-700 z-50 pointer-events-auto accent-green-800 cursor-pointer"
/>
          <Menu as="div" className="relative inline-block text-left">
            <div>
              <Menu.Button className="p-1 hover:bg-gray-100 rounded-full">
                <HiOutlineDotsVertical className="h-5 w-5 text-gray-500" />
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
              <Menu.Items className="absolute right-0 mt-2 w-56 origin-top-right divide-y divide-gray-100 rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none z-10">
                <div className="px-1 py-1">
                  <Menu.Item>
                    {({ active }) => (
                      <button
                        className={`${
                          active ? "bg-gray-100 text-gray-900" : "text-gray-700"
                        } group flex w-full items-center rounded-md px-2 py-2 text-sm`}
                      >
                        Edit
                      </button>
                    )}
                  </Menu.Item>
                  <Menu.Item>
                    {({ active }) => (
                      <button
                        className={`${
                          active ? "bg-gray-100 text-gray-900" : "text-gray-700"
                        } group flex w-full items-center rounded-md px-2 py-2 text-sm`}
                      >
                        Duplicate
                      </button>
                    )}
                  </Menu.Item>
                  <Menu.Item>
                    {({ active }) => (
                      <button
                        className={`${
                          active ? "bg-gray-100 text-gray-900" : "text-gray-700"
                        } group flex w-full items-center rounded-md px-2 py-2 text-sm`}
                      >
                        Archive
                      </button>
                    )}
                  </Menu.Item>
                </div>
              </Menu.Items>
            </Transition>
          </Menu>
        </div>

        {/* Title */}
        <div className="flex items-center mb-1">
          <h3 className="text-base font-medium text-gray-900">{kit.name}</h3>
          <button className="ml-2 text-gray-400 hover:text-gray-600">
            <HiOutlinePencil className="h-4 w-4" />
          </button>
        </div>

        {/* Creator and date */}
        <p className="text-xs text-gray-500 mt-2 mb-5">
          Created by {kit.creator} <span className="text-gray-200 mx-2">|</span>{kit.createdDate}
        </p>

        {/* Status indicators */}
        <div className="flex items-center space-x-4 mb-7">
          <div className="flex items-center bg-[#1FC16B33] p-2 rounded-xl">
            <div className="w-2 h-2 bg-green-500 rounded-full mr-1.5"></div>
            <span className="text-xs text-gray-700">Active ({kit.activeCount})</span>
          </div>
          <div className="flex items-center bg-[#eeee] p-2 rounded-xl">
            <div className="w-2 h-2 bg-gray-400 rounded-full mr-1.5"></div>
            <span className="text-xs text-gray-700">Inactive ({kit.inactiveCount})</span>
          </div>
        </div>

        {/* Metrics */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center text-xs">
            <svg
              viewBox="0 0 30 30"
              className="lg:h-6 lg:w-6 h-4 w-4 text-gray-500"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M8 12l3 3 5-5" />
            </svg>
            <div className="flex items-center gap-2 -mt-2">
            <span className="lg:text-[14px] text-gray-500">ROAS: </span>
            <span className="lg:text-sm text-xs">{kit.roas}x</span>
            </div>
          </div>
          <div className="flex items-center text-xs">
            <svg
              viewBox="0 0 30 30"
              className="lg:h-5 lg:w-5 h-4 w-4 text-gray-500"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </svg>
            <div className="flex items-center gap-2 -mt-2 -ml-1">
            <span className="lg:text-[14px] text-gray-500">Spend: </span>
            <span className="lg:text-sm text-xs">{kit.spend}x</span>
            </div>
          </div>
          <div className="flex items-center space-x-1 text-xs">
            <svg
              viewBox="0 0 30 30"
               className="lg:h-6 lg:w-6 h-4 w-4 text-gray-500"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
              <polyline points="16 7 22 7 22 13" />
            </svg>
            <div className="flex items-center gap-2 -mt-2 -ml-2">
            <span className="lg:text-[14px] text-gray-500">CTR: </span>
            <span className="lg:text-sm text-xs">{kit.ctr}%</span>
            </div>
          </div>
        </div>

        {/* Format section */}
        <div className="bg-gray-50 p-3 rounded-md mb-4">
          <h4 className="text-xs font-medium text-gray-700 mb-2">Format</h4>
          <div className="flex flex-wrap gap-x-3 gap-y-2 text-xs">
            <span className="flex items-center bg-white py-1 px-2 rounded-md">
              <div className="w-2 h-2 bg-red-500 rounded-full mr-1.5"></div>
              <span>Single image/video ({kit.formats.singleImageVideo})</span>
            </span>
            <span className="flex items-center bg-white py-1 px-2 rounded-md">
              <div className="w-2 h-2 bg-blue-500 rounded-full mr-1.5"></div>
              <span>Carousel ({kit.formats.carousel})</span>
            </span>
            {kit.formats.other > 0 && (
              <span className="flex items-center">
                <span>+{kit.formats.other} more</span>
                <div className="ml-1 w-5 h-5 bg-gray-200 rounded-full flex items-center justify-center">
                  <span className="text-xs text-gray-600">i</span>
                </div>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Thumbnails - full width */}
      <div className="flex w-[93%] mx-auto mb-2 gap-1">
        {kit.thumbnails.slice(0, 2).map((thumbnail, index) => (
          <div key={index} className="flex-1 relative h-16 bg-gray-100 rounded-md">
            <Image src={thumbnail || "/placeholder.svg"} alt={`Thumbnail ${index + 1}`} fill className="object-cover  rounded-md" />
          </div>
        ))}
        {kit.totalMedia >= 3 && (
          <div className="flex-1 relative h-16 bg-gray-800 flex items-center justify-center  rounded-md relative cursor-pointer">
            <Image src={kit.thumbnails[2] || "/placeholder.svg"} alt={`Thumbnail ${3}`} fill className="object-cover  rounded-md" />
            <span className="text-white text-xs absolute bg-black/80 bg-opacity-60 top-0 left-0 w-full h-full flex items-center justify-center rounded-md">+{kit.totalMedia - 3} media</span>
          </div>
        )}
      </div>
    </div>
  )
}
