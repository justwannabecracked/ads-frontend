"use client"

import PrimaryButton from "@/components/atoms/buttons"
import { HiOutlinePlus } from "react-icons/hi"
import "react-date-range/dist/styles.css"
import "react-date-range/dist/theme/default.css"
import AdsCalender from "./adCalender"


interface HeaderProps {
  onCreateNew: () => void
  onDateRangeChange: (startDate: Date, endDate: Date) => void
}

export function Header({ onCreateNew, onDateRangeChange }: HeaderProps) {
 
  return (
    <div className="flex lg:flex-row flex-col justify-between lg:items-center gap-y-5 lg:gap-[unset]">
      <h1 className="text-xl font-semibold text-gray-900">Ad Creatives</h1>
      <div className="flex items-center justify-between lg:justify-start space-x-4">
      <AdsCalender onDateRangeChange={onDateRangeChange} />
        <PrimaryButton text="New creative kit" Icon={HiOutlinePlus} onClick={onCreateNew} />
      </div>
    </div>
  )
}