"use client"

import { LuLayoutGrid, LuLayoutList } from "react-icons/lu"
import { FilterDropdown } from "../../components/filter-dropdown"
import { ArrowUpIcon } from "@heroicons/react/solid"
import { HiOutlineChevronDown, HiOutlineChevronUp } from "react-icons/hi2"
import { HiChevronUp, HiChevronDown } from "react-icons/hi";
import { FiTriangle } from "react-icons/fi"

const AdsHeader = () => {

    return (
        <div className="flex items-center justify-between bg-white p-4 border-b border-t">

        <div className="flex items-center space-x-2">
            <span className="text-sm font-medium">Sort</span>
            <button
                className="border border-gray-300 rounded p-1.5 flex items-center gap-2"
            >
                <ArrowUpIcon className="lg:h-5 lg:w-5 w-4 h-4" />
                
                    <HiOutlineChevronUp className="lg:h-6 lg:w-6 w-4 h-4 text-gray-500" />
                {/* )  (
                    <HiOutlineChevronDown className="lg:h-6 lg:w-6 w-4 h-4 text-gray-500" />
                ) */}
            </button>
        </div>

        <div className="flex items-center gap-4 ">
            <div className="flex items-center gap-2">
                    <button className="text-xs border border-gray-200 p-1 rounded-sm flex flex-col gap-1">
                        <FiTriangle />
                        <FiTriangle className="rotate-180" />
                    </button>
            <FilterDropdown label="ROAS (All)" isAds={true} />
            </div>
            <div className="flex items-center gap-2">
                    <button className="text-xs border border-gray-200 p-1 rounded-sm flex flex-col gap-1">
                        <FiTriangle />
                        <FiTriangle className="rotate-180" />
                    </button>
            <FilterDropdown label="Amount spent" isAds={true} />
            </div>
        </div>
    </div>
    )
}

export default AdsHeader