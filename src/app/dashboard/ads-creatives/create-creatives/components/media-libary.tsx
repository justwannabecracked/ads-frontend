
"use client"

import Image from "next/image";
import { PiVideo } from "react-icons/pi";
import { TbPhotoSpark } from "react-icons/tb";
import { VscChevronDown } from "react-icons/vsc";
import { FaCheck } from "react-icons/fa6";
import { Dispatch, SetStateAction, useState } from "react";
import test from "../../../../../../public/images/food.png";
import spent from "../../../../../../public/images/spent.png";
import { LuLayoutGrid, LuLayoutList } from "react-icons/lu";
import { FilterDropdown } from "../../components/filter-dropdown";
import { ArrowUpIcon } from "@heroicons/react/solid";
import { HiOutlineChevronDown, HiOutlineChevronUp } from "react-icons/hi2";
import { useAdCreativeStore } from "@/states/zustand/adCreatives";

const mediaLibraryData = [
    {
        id: 1,
        type: "image",
        amountSpent: 234,
        cpc: 234,
        cpm: 234,
        roas: 234,
        format: "single" as const,
        primaryText: ["Discover our latest image ad!"],
        headlines: ["Image Ad #1"],
        descriptions: ["High-quality image ad with great visuals. Spend: $234, ROAS: 234."],
        cta: "Learn More",
        url: "https://example.com/image-ad-1",
        display: "Image Display Ad",
    },
    {
        id: 2,
        type: "video",
        amountSpent: 234,
        cpc: 234,
        cpm: 234,
        roas: 234,
        format: "carousel" as const,
        primaryText: ["Check out our engaging video ad!"],
        headlines: ["Video Ad #2"],
        descriptions: ["Dynamic video ad with high engagement. Spend: $234, ROAS: 234."],
        cta: "Watch Now",
        url: "https://example.com/video-ad-2",
        display: "Video Carousel Ad",
    },
];

type mediaProp = {
    setMinimumSpent: Dispatch<SetStateAction<number | string>>;
    minimumSpent: number | string;
    sortDirection: "asc" | "desc";
    setSortDirection: Dispatch<SetStateAction<"asc" | "desc">>;
};

const MediaLibrary = ({ minimumSpent, setMinimumSpent, sortDirection, setSortDirection }: mediaProp) => {
    const [selectedItems, setSelectedItems] = useState<number[]>([]);
    const { setAdCreative, toggleSelected } = useAdCreativeStore();

    const handleToggleSelected = (id: number, item: typeof mediaLibraryData[number]) => {
        setSelectedItems((prev) => {
            const isCurrentlySelected = prev.includes(id);
            let newSelectedItems: number[];

            if (!isCurrentlySelected) {
                // Select only the new item, deselecting all others
                newSelectedItems = [id];
                const { format, primaryText, headlines, descriptions, cta, url, display } = item;
                setAdCreative({ primaryText, headlines, descriptions, cta, url, display });
                toggleSelected(); // Set selected to true
            } else {
                // Deselect the item
                newSelectedItems = [];
                setAdCreative({

                    primaryText: ["Default primary text"],
                    headlines: ["Default headline"],
                    descriptions: ["Default description"],
                    cta: "Click Here",
                    url: "https://example.com",
                    display: "Default display",
                });
                toggleSelected(); // Set selected to false
            }

            return newSelectedItems;
        });
    };

    return (
        <div className="">
            <div className="flex items-center justify-between bg-white p-4 -mx-5">
                <div className="flex items-center space-x-2">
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
                <div className="flex items-center gap-4">
                    <FilterDropdown label="ROAS (All)" />
                    <div className="inline-flex gap-3 justify-between items-center rounded-md bg-white px-3 py-1 text-sm font-medium text-gray-700 border border-gray-300 w-fit">
                        <span className="text-sm font-medium">Minimum spent</span>
                        <div className="flex items-center gap-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 w-28 py-1 px-2">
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
                    <div className="shadow rounded-lg flex items-center gap-3 p-2">
                        <button>
                            <LuLayoutGrid size={25} />
                        </button>
                        <button>
                            <LuLayoutList size={25} />
                        </button>
                    </div>
                </div>
            </div>
            <div className="grid grid-cols-2 gap-4 mt-5">
                {mediaLibraryData.map((item) => {
                    const isSelected = selectedItems.includes(item.id);
                    return (
                        <div
                            key={item.id}
                            className={`border border-gray-200 bg-white rounded-lg p-2`}
                        >
                            <div className="relative aspect-video rounded-lg mb-4 overflow-hidden group">
                                <Image
                                    src={test}
                                    alt=""
                                    fill
                                    className="object-cover"
                                />
                                <div
                                    onClick={() => handleToggleSelected(item.id, item)}
                                    className={`absolute inset-0 cursor-pointer transition-all duration-200 bg-black/40 opacity-0 group-hover:opacity-100`}
                                >
                                    <div
                                        className={`absolute top-2 right-2 w-6 h-6 rounded-md flex items-center justify-center ${
                                            isSelected
                                                ? "bg-green-400 text-white border-2 border-white"
                                                : "bg-transparent text-gray-700 border border-white/50"
                                        }`}
                                    >
                                        {isSelected && <FaCheck className="w-3 h-3" />}
                                    </div>
                                </div>
                                <span className="text-white absolute left-2 top-2 bg-[#332D2DAD] py-1 px-3 rounded-lg flex items-center gap-2 text-sm font-semibold z-10">
                                    {item.type === "image" ? <TbPhotoSpark /> : <PiVideo />}
                                    {item.type === "image" ? "Images" : "Video"}
                                </span>
                            </div>
                            <div className="space-y-5 text-sm">
                                {[
                                    { label: "Amount spent", value: item.amountSpent },
                                    { label: "CPC (All clicks)", value: item.cpc },
                                    { label: "CPM", value: item.cpm },
                                    { label: "ROAS (All)", value: item.roas },
                                ].map((stat, idx) => (
                                    <div key={idx} className="flex justify-between">
                                        <div className="flex items-center gap-2">
                                            <Image src={spent} alt="Stat Icon" width={17} height={17} />
                                            <span className="text-gray-600 font-light text-sm">{stat.label}</span>
                                            <VscChevronDown className="w-6 h-6 text-gray-800" />
                                        </div>
                                        <span className="font-medium lg:text-base text-sm">${stat.value}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default MediaLibrary;