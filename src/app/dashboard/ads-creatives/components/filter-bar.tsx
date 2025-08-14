"use client"

import { HiOutlineChevronDown, HiOutlineChevronUp, HiOutlineSearch } from "react-icons/hi"
import { FilterDropdown } from "./filter-dropdown"
import { ArrowUpIcon } from "@heroicons/react/solid"
import { Dispatch, SetStateAction, useState } from "react"

interface FilterBarProps {
  sortDirection: "asc" | "desc"
  setSortDirection: (direction: "asc" | "desc") => void
  searchQuery: string
  setSearchQuery: (query: string) => void
  viewPerPage: number
  minimumSpent: string | number
  setMinimumSpent: Dispatch<SetStateAction<string | number>>
  setViewPerPage: (perPage: number) => void
}

export function FilterBar({
  sortDirection,
  setSortDirection,
  searchQuery,
  setSearchQuery,
  viewPerPage,
  minimumSpent,
  setMinimumSpent,
  setViewPerPage,
}: FilterBarProps) {


  // const formatCurrency = (value: number | string) => {
  //   const num = typeof value === "string" ? parseFloat(value.replace(/[^0-9.]/g, "")) : value;
  //   if (isNaN(num)) return "$0";
  //   return new Intl.NumberFormat("en-US", {
  //     style: "currency",
  //     currency: "USD",
  //     maximumFractionDigits: 0,
  //   }).format(num);
  // };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-y-4 border-b border-gray-200 pb-5 px-5">
        <h2 className="text-base font-medium text-gray-900">Creative kits</h2>
        <div className="flex items-center lg:space-x-4">
          <div className="lg:flex hidden items-center space-x-2 rounded-md py-1 px-2">
            <span className="text-sm text-gray-600">View per page</span>
            <input
              type="number"
              placeholder="per page"
              className="border border-gray-300 rounded-md focus:outline-none  text-black placeholder:text-black focus:outline-none w-20 bg-transparent w-28 py-0.5 px-2 text-black placeholder:text-gray-400 placeholder:text-sm placeholder:font-normal"
              value={viewPerPage}
              onChange={(e) => setViewPerPage(parseInt(e.target.value))}
            />
          </div>
          <div className="relative">
            <HiOutlineSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search"
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none bg-transparent"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-y-4 md:gap-x-5 md:flex-row md:items-center justify-between  pb-4 w-full px-5">
        <div className="flex items-center space-x-2 ">
          <span className="text-sm font-medium">Sort</span>
          <button
            onClick={() => setSortDirection(sortDirection === "asc" ? "desc" : "asc")}
            className="border border-gray-300 rounded p-1.5 flex items-center gap-2"
          >
            <ArrowUpIcon className="lg:h-5 lg:w-5 w-4 h-4" />
            {sortDirection === "asc" ? (
              <HiOutlineChevronUp className="lg:h-6 lg:w-6 w-4 h-4 text-gray-500" />
            ) : (
              <HiOutlineChevronDown className="lg:h-6 lg:w-6 w-4 h-4 text-gray-500" />
            )}
          </button>
        </div>

        <div className="flex md:items-center flex-col md:flex-row gap-5 ">
          <div className="inline-flex gap-3 justify-between items-center rounded-md bg-white px-3 py-1 text-sm font-medium text-gray-700 border border-gray-300 w-fit">
            <span className="text-sm font-medium">Minimum spent</span>
            <div className="flex items-center gap-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 w-28 py-1 px-2 ">
              <span>$</span>
              <input
                type="text"
                inputMode="numeric"
                className="border-none text-black placeholder:text-black focus:outline-none w-20 bg-transparent"
                placeholder="0"
                value={minimumSpent}
                onChange={(e) => {
                  const value = e.target.value;
                  const numericValue = parseFloat(value.replace(/[^0-9.]/g, ""));
                  setMinimumSpent(isNaN(numericValue) ? "" : numericValue);
                }}
              />

            </div>
          </div>
          <div className="flex items-center gap-3"> 
          <FilterDropdown label="Ads format" />
          <FilterDropdown label="Metadata" />
          <FilterDropdown label="Dimensions" />
          </div>
        </div>
      </div>
    </div>
  )
}
