"use client"

import { Menu, Transition } from "@headlessui/react"
import { Fragment } from "react"
import { HiChevronDown } from "react-icons/hi"

interface FilterDropdownProps {
  label: string
  options?: string[]
  onSelect?: (option: string) => void,
  isAds?: boolean
}

export function FilterDropdown({
  label,
  options = ["Option 1", "Option 2", "Option 3"],
  onSelect,
  isAds
}: FilterDropdownProps) {
  return (
    <Menu as="div" className="relative inline-block text-left">
      <div>
        <Menu.Button className={`inline-flex w-full justify-between items-center rounded-md bg-white ${isAds ? "px-1" : 'px-3'} py-2 text-sm font-medium text-gray-700 border border-gray-300`}>
          <span className={`${isAds ? "text-xs" : ""}`}>{label}</span>
          <HiChevronDown className="ml-2 h-4 w-4" />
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
        <Menu.Items className="absolute md:right-0 mt-2 w-56 origin-top-right divide-y divide-gray-100 rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none z-10">
          <div className="px-1 py-1">
            {options.map((option) => (
              <Menu.Item key={option}>
                {({ active }) => (
                  <button
                    className={`${
                      active ? "bg-gray-100 text-gray-900" : "text-gray-700"
                    } group flex w-full items-center rounded-md px-2 py-2 text-sm`}
                    onClick={() => onSelect && onSelect(option)}
                  >
                    {option}
                  </button>
                )}
              </Menu.Item>
            ))}
          </div>
        </Menu.Items>
      </Transition>
    </Menu>
  )
}
