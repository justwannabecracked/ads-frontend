"use client"

import { useState } from "react"
import { Menu, Transition } from "@headlessui/react"
import { Fragment } from "react"
import { HiOutlineDotsVertical, HiOutlinePhotograph, HiOutlinePlay } from "react-icons/hi"
import { HiChevronDown } from "react-icons/hi"
import Image from "next/image"
import creative1 from "../../../../../public/images/creative1.png"
import creative2 from "../../../../../public/images/creative2.png"

interface CreativeCardProps {
  creative: {
    id: number
    title: string
    image?: string
    carousel?: string[]
    video?: string
    videoCarousel?: string
    status: string
    amountSpent: number
    roas: number
    lastUpdated: string
    created: string
  }
}

export function CreativeCard({ creative }: CreativeCardProps) {
  const [currentSlide, setCurrentSlide] = useState(0)

  // Determine the content type and total slides
  const isCarousel = creative.carousel && creative.carousel.length > 0
  const isVideo = !!creative.video
  const isVideoCarousel = !!creative.videoCarousel
  const totalSlides = isCarousel
    ? creative.carousel?.length ?? 0
    : isVideoCarousel
    ? 1 // Assuming videoCarousel has one video for now
    : isVideo
    ? 1
    : 1
  const contentType = isCarousel
    ? "carousel"
    : isVideoCarousel
    ? "video carousel"
    : isVideo
    ? "single video"
    : "single image"
  const currentMedia = isCarousel
    ? creative.carousel?.[currentSlide] ?? "/placeholder.svg"
    : isVideo
    ? creative.video ?? "/placeholder.svg"
    : isVideoCarousel
    ? creative.videoCarousel ?? "/placeholder.svg"
    : creative.image || "/placeholder.svg"

  // Handle slide navigation
  const handleNext = () => {
    setCurrentSlide((prev) => (prev + 1) % totalSlides)
  }

  const handlePrev = () => {
    setCurrentSlide((prev) => (prev - 1 + totalSlides) % totalSlides)
  }

  // Handle swipe gestures
  const handleTouchStart = (e: React.TouchEvent) => {
    const touchStartX = e.touches[0].clientX
    const handleTouchMove = (moveEvent: TouchEvent) => {
      const touchEndX = moveEvent.touches[0].clientX
      const diff = touchStartX - touchEndX
      if (diff > 50) handleNext() // Swipe left
      if (diff < -50) handlePrev() // Swipe right
      document.removeEventListener("touchmove", handleTouchMove)
    }
    document.addEventListener("touchmove", handleTouchMove, { passive: true })
    document.addEventListener(
      "touchend",
      () => document.removeEventListener("touchmove", handleTouchMove),
      { once: true }
    )
  }

  return (
    <div className="bg-white border border-gray-200 rounded-3xl overflow-hidden relative">
      <div className="p-3">
        {/* Header with checkbox, status and menu */}
        <div className="flex items-center justify-between mb-2 border-b border-gray-100 pb-1">
          <div className="relative">
          <input
  type="checkbox"
  className="h-5 w-5 rounded border-gray-300 text-green-600 focus:ring-green-700 z-50 pointer-events-auto accent-green-800 cursor-pointer"
/>
          </div>
          <div className="flex items-center space-x-2">
            <span className="bg-gray-100 text-gray-700 text-xs px-3 py-1 rounded-md">
              {creative.status === "active" ? "Active" : "Inactive"}
            </span>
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
                <Menu.Items className="absolute right-0 mt-2 w-56 origin-top-right divide-y divide-gray-100 rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none z-50">
                  <div className="px-1 py-1">
                    <Menu.Item>
                      {({ active }) => (
                        <button
                          className={`${active ? "bg-gray-100 text-gray-900" : "text-gray-700"} group flex w-full items-center rounded-md px-2 py-2 text-sm`}
                        >
                          Edit
                        </button>
                      )}
                    </Menu.Item>
                    <Menu.Item>
                      {({ active }) => (
                        <button
                          className={`${active ? "bg-gray-100 text-gray-900" : "text-gray-700"} group flex w-full items-center rounded-md px-2 py-2 text-sm`}
                        >
                          Duplicate
                        </button>
                      )}
                    </Menu.Item>
                    <Menu.Item>
                      {({ active }) => (
                        <button
                          className={`${active ? "bg-gray-100 text-gray-900" : "text-gray-700"} group flex w-full items-center rounded-md px-2 py-2 text-sm`}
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
        </div>

        {/* Title with sparkle emojis */}
        <p className="text-sm font-normal mb-2">✨ {creative.title} ✨</p>

        {/* Image with label, swipe functionality, and preview button on hover */}
        <div className="relative mb-3 group">
          <div
            className="relative h-48 w-full bg-gray-100 rounded-md overflow-hidden"
            onTouchStart={isCarousel || isVideoCarousel ? handleTouchStart : undefined}
          >
            <Image src={currentMedia || "/placeholder.svg"} alt={creative.title} fill className="object-cover" />
            {(isCarousel || isVideoCarousel) && (
              <div className="absolute bottom-2 right-2 bg-gray-800 bg-opacity-75 text-white text-xs px-2 py-1 rounded-md z-40">
                {currentSlide + 1}/{totalSlides}
              </div>
            )}
            {/* Preview button on hover */}
            <button className="absolute inset-0 flex items-center justify-center bg-gray-600 bg-opacity-50 opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-30">
              <span className="primary-800 bg-opacity-75 text-white text-sm px-3 py-1 rounded-full h-10 flex items-center uppercase">
                Preview
              </span>
            </button>
          </div>
          <div className="absolute top-2 left-2 bg-gray-800 bg-opacity-75 text-white text-xs px-2 py-1 rounded-md flex items-center z-40">
            {isVideo ? <HiOutlinePlay className="mr-1 h-4 w-4" /> : <HiOutlinePhotograph className="mr-1 h-4 w-4" />}
            {contentType}
          </div>
        </div>

        {/* Metrics */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <button className="text-sm flex items-center font-normal text-gray-500">
              Amount spent
              <HiChevronDown className="ml-1 h-4 w-4" />
            </button>
            <span className="text-sm font-normal">${creative.amountSpent}</span>
          </div>

          <div className="flex justify-between items-center">
            <button className="text-sm flex items-center font-normal text-gray-500">
              ROAS (All)
              <HiChevronDown className="ml-1 h-4 w-4" />
            </button>
            <span className="text-sm font-normal">{creative.roas}</span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-500">Last updated</span>
            <span className="text-sm">{creative.lastUpdated}</span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-500">Created</span>
            <span className="text-sm">{creative.created}</span>
          </div>
        </div>
      </div>
    </div>
  )
}