"use client"

import { HiOutlinePlus } from "react-icons/hi"
import Image from "next/image"
import noMedia from "../../../../../public/images/nomedia.png"

interface EmptyStateProps {
  onCreateNew: () => void
}

export function EmptyState({ onCreateNew }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 bg-gray-100">
      <div className="w-32 h-32 relative mb-6">
        <Image
          src={noMedia}
          alt="No creatives"
          width={128}
          height={128}
          className="object-contain"
        />
      </div>
      <h3 className="text-lg font-medium text-gray-900 mb-2">No creative kits yet</h3>
      <p className="text-sm text-gray-500 mb-6">
        No creative kits yet? Start creating by clicking the new creative kit button.
      </p>
      <button
        onClick={onCreateNew}
        className="bg-teal-700 hover:bg-teal-800 text-white px-4 py-2 rounded-md flex items-center"
      >
        <HiOutlinePlus className="mr-2" />
        New creative kit
      </button>
    </div>
  )
}
