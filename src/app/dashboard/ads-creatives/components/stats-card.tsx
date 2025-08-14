"use client"

import { FiBarChart2 } from "react-icons/fi"
import { PiRocketLaunchLight } from "react-icons/pi"

interface StatsCardProps {
  title: string
  count: number
  percentChange: number
}

export function StatsCard({ title, count, percentChange }: StatsCardProps) {
  return (
    <div className="border border-gray-200 rounded-xl p-4 flex items-end justify-between">
      <div className="flex items-start w-full" >
        <div className="lg:w-10 lg:h-10 w-6 h-6 rounded-md flex items-center justify-center mr-3 shadow-xs border border-gray-200">
          <PiRocketLaunchLight className="text-gray-500 lg:text-3xl text-xl text-green-800" />
        </div>
        <div className="flex flex-col lg:gap-3 gap-1">
          <p className="lg:text-sm text-xs text-gray-600">{title}</p>
          <p className="lg:text-2xl text-lg font-semibold">{count}</p>
        </div>
      </div>
      <div className="text-green-500 text-sm shadow-sm border p-1 rounded-md text-xs w-fit flex items-center gap-1">↗ <span className="text-black">{percentChange}%</span></div>
    </div>
  )
}
