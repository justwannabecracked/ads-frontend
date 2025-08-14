"use client"

import { Fragment } from "react"
import { Tab } from "@headlessui/react"

interface TabsProps {
  active: string
  setActive: (tab: string) => void
  counts: {
    kit: number
    all: number
    active: number
    inactive: number
    new: number
    archived: number
  }
}

export function Tabs({ active, setActive, counts }: TabsProps) {
  const tabs = [
    {id: "kit", label: "Creative Kits", count: counts.kit},
    { id: "all", label: "All Creatives", count: counts.all },
    { id: "active", label: "Active", count: counts.active },
    { id: "inactive", label: "Inactive", count: counts.inactive },
    { id: "new", label: "New", count: counts.new },
    { id: "archived", label: "Archived", count: counts.archived },
  ]

  return (
    <div className="border-b border-gray-200 w-full max-w-full lg:w-fit">
      <Tab.Group
        selectedIndex={tabs.findIndex((tab) => tab.id === active)}
        onChange={(index) => setActive(tabs[index].id)}
      >
        <Tab.List className="flex space-x-8 overflow-x-auto flex-nowrap scrollbar-hide">
          {tabs.map((tab) => (
            <Tab key={tab.id} as={Fragment}>
              {({ selected }) => (
                <button
                  className={`
                    py-4 px-1 text-sm font-medium border-b-2 focus:outline-none whitespace-nowrap
                    ${
                      selected
                        ? "border-teal-600 text-teal-600"
                        : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                    }
                  `}
                >
                  {tab.label} {tab.count > 0 && tab.id === active && `(${tab.count})`}
                </button>
              )}
            </Tab>
          ))}
        </Tab.List>
      </Tab.Group>
    </div>
  )
}