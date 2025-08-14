"use client"

import { HiX } from "react-icons/hi"

interface SidebarProps {
  active: string
  setActive: (item: string) => void
  counts: {
    kit: number
    all: number
    active: number
    inactive: number
    drafts: number
    archived: number
    new: number
  }
  isOpen?: boolean
  onClose?: () => void
}

export function Sidebar({ active, setActive, counts, isOpen = false, onClose }: SidebarProps) {
  const items = [
    {id: "kit", label: "Creative Kits", count: counts.kit},
    { id: "all", label: "All Creatives", count: counts.all },
    { id: "active", label: "Active", count: counts.active },
    { id: "inactive", label: "Inactive", count: counts.inactive },
    { id: "new", label: "New", count: counts.new },
    { id: "archived", label: "Archived", count: counts.archived },
  ]

  return (
    <>
      <div className="hidden lg:block space-y-1 w-full ">
        {items.map((item) => (
          <button
            key={item.id}
            onClick={() => setActive(item.id)}
            className={`
              w-full text-left px-3 py-3 lg:text-sm text-xs rounded-md flex items-center justify-between
              ${active === item.id ? "bg-green-50 text-green-800 font-medium" : " text-gray-700 hover:bg-gray-100 font-light"}
            `}
          >
           <span> {item.label}</span>
          {
            active === item.id &&  <span> ({item.count})</span>
          }
          </button>
        ))}
      </div>
    </>
  )
}