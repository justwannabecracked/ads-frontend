"use client"

import { Dialog, Menu, Transition, Tab } from "@headlessui/react"
import { subDays } from "date-fns"
import { Dispatch, Fragment, SetStateAction, useState } from "react"
import {
    FaSearch,
    FaCheck,
} from "react-icons/fa"
import AdsCalender from "../../components/adCalender"
import MediaLibary from "./media-libary"
import ADCopy from "./adCopy"
import { classNames } from "@/lib/util"
import { adsInterface } from "../../data/interface"
import Headlines from "./headlines"
import PrimaryText from "./PrimaryText"

// Mock data for the performance modal
const mediaLibraryData = [
    { id: 1, type: "image", amountSpent: 234, cpc: 234, cpm: 234, roas: 234 },
    { id: 2, type: "video", amountSpent: 234, cpc: 234, cpm: 234, roas: 234 },
]

const adsCopyData: adsInterface[] = [
    {
        id: 1,
        text: "Experience comfort like never before, shop our latest collection and enjoy free shipping today!",
        roas: 0.0,
        amountSpent: 0.44,
        selected: true,
    },
    {
        id: 2,
        text: "Experience comfort like never before, shop our latest collection and enjoy free shipping today!",
        roas: 0.0,
        amountSpent: 0.44,
        selected: false,
    },
    {
        id: 3,
        text: "Experience comfort like never before, shop our latest collection and enjoy free shipping today!",
        roas: 0.0,
        amountSpent: 0.44,
        selected: false,
    },
    {
        id: 4,
        text: "Experience comfort like never before, shop our latest collection and enjoy free shipping today!",
        roas: 0.0,
        amountSpent: 0.44,
        selected: false,
    },
]

const headlinesData = [
    { id: 1, text: "4by4 Sdd Jerry Curl Hair", roas: 0.0, amountSpent: 0.44, selected: true },
    { id: 2, text: "4by4 Sdd Jerry Curl Hair", roas: 0.0, amountSpent: 0.44, selected: false },
    { id: 3, text: "4by4 Sdd Jerry Curl Hair", roas: 0.0, amountSpent: 0.44, selected: false },
    { id: 4, text: "4by4 Sdd Jerry Curl Hair", roas: 0.0, amountSpent: 0.44, selected: false },
    { id: 5, text: "4by4 Sdd Jerry Curl Hair", roas: 0.0, amountSpent: 0.44, selected: false },
    { id: 6, text: "4by4 Sdd Jerry Curl Hair", roas: 0.0, amountSpent: 0.44, selected: false },
]

const PerformanceModal = ({
    isPerformanceModalOpen,
    setIsPerformanceModalOpen,
    minimumSpent,
    setMinimumSpent,
    onSelect,
    options = ["Option 1", "Option 2", "Option 3"],

}: {
    isPerformanceModalOpen: boolean,
    setIsPerformanceModalOpen: Dispatch<SetStateAction<boolean>>,
    minimumSpent: string | number
    setMinimumSpent: Dispatch<SetStateAction<string | number>>
    onSelect?: (option: string) => void,
    options: string[]

}) => {

    const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc")
    const [dateRange, setDateRange] = useState({
        startDate: subDays(new Date(), 7),
        endDate: new Date(),
    })


    const handleDateRangeChange = (startDate: Date, endDate: Date) => {
        setDateRange({ startDate, endDate })
    }

    return (
        <>
            <Transition appear show={isPerformanceModalOpen} as={Fragment}>
                <Dialog as="div" className="relative z-50" onClose={setIsPerformanceModalOpen}>
                    <Transition.Child
                        as={Fragment}
                        enter="ease-out duration-300"
                        enterFrom="opacity-0"
                        enterTo="opacity-100"
                        leave="ease-in duration-200"
                        leaveFrom="opacity-100"
                        leaveTo="opacity-0"
                    >
                        <div className="fixed inset-0 bg-black bg-opacity-25" />
                    </Transition.Child>

                    <div className="fixed inset-0 overflow-hidden">
                        <div className="absolute inset-0 overflow-hidden">
                            <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
                                <Transition.Child
                                    as={Fragment}
                                    enter="transform transition ease-in-out duration-500 sm:duration-700"
                                    enterFrom="translate-x-full"
                                    enterTo="translate-x-0"
                                    leave="transform transition ease-in-out duration-500 sm:duration-700"
                                    leaveFrom="translate-x-0"
                                    leaveTo="translate-x-full"
                                >
                                    <Dialog.Panel className="pointer-events-auto w-screen max-w-3xl relative">
                                        <div className="flex h-full flex-col bg-gray-100 shadow-xl">
                                            {/* Header */}
                                            <div className="bg-gray-200 px-6 py-5 border-b border-gray-200">
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-4">
                                                        <Dialog.Title className="text-lg font-semibold text-gray-500">
                                                            Ads elements and metrics
                                                        </Dialog.Title>
                                                    </div>
                                                    <AdsCalender onDateRangeChange={handleDateRangeChange} />
                                                </div>
                                            </div>

                                            {/* Tabs */}
                                            <div className="mt-4">
                                                <Tab.Group>
                                                    <div className="px-6 bg-gray-50 pb-4">
                                                        <Tab.List className="flex space-x-8 ">
                                                            {["Media library", "Ads copy", "Headlines", "Primary text", "CTA", "URL"].map((tab) => (
                                                                <Tab
                                                                    key={tab}
                                                                    className={({ selected }) =>
                                                                        classNames(
                                                                            "py-4 px-1 border-b-2  text-sm focus:outline-none",
                                                                            selected
                                                                                ? "border-green-800 text-green-900 font-bold"
                                                                                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300",
                                                                        )
                                                                    }
                                                                >
                                                                    {tab}
                                                                </Tab>
                                                            ))}
                                                        </Tab.List>
                                                        <div className="flex items-center gap-4 mt-4 w-[85%] mx-auto">
                                                            <div className="relative flex-1">
                                                                <FaSearch className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                                                <input
                                                                    type="text"
                                                                    placeholder="Search"
                                                                    className="w-full pl-10 pr-3 py-2 border border-gray-100 h-12 rounded-lg focus:outline-green-800"
                                                                />
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <Tab.Panels className="flex-1 overflow-y-auto">
                                                        {/* Media Library Tab */}
                                                        <Tab.Panel className="px-6">
                                                            <MediaLibary setMinimumSpent={setMinimumSpent} minimumSpent={minimumSpent} sortDirection={sortDirection} setSortDirection={setSortDirection} />
                                                        </Tab.Panel>

                                                        {/* Ads Copy Tab */}
                                                        <Tab.Panel className="">
                                                            <ADCopy data={adsCopyData} />
                                                        </Tab.Panel>

                                                        {/* Headlines Tab */}
                                                        <Tab.Panel className="">
                                                        <Headlines data={headlinesData} />
                                                        </Tab.Panel>

                                                        {/* Primary Text Tab */}
                                                        <Tab.Panel className="">
                                                        <PrimaryText data={adsCopyData} />
                                                        </Tab.Panel>

                                                        {/* CTA Tab */}
                                                        <Tab.Panel className="p-6">
                                                            <div className="text-center py-12 text-gray-500">
                                                                <p>CTA performance data will be displayed here</p>
                                                            </div>
                                                        </Tab.Panel>

                                                        {/* URL Tab */}
                                                        <Tab.Panel className="p-6">
                                                            <div className="text-center py-12 text-gray-500">
                                                                <p>URL performance data will be displayed here</p>
                                                            </div>
                                                        </Tab.Panel>
                                                    </Tab.Panels>
                                                </Tab.Group>
                                            </div>
                                        </div>
                                    </Dialog.Panel>
                                </Transition.Child>
                            </div>
                        </div>
                    </div>
                </Dialog>
            </Transition>
        </>
    )
}

export default PerformanceModal