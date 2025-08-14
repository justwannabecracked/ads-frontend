"use client"

import { useState, SetStateAction } from "react";
import CreateCreativeHeaders from "./components/CreateCreativeHeaders";
import SubHeader from "./components/SubHeader";
import LeftSideBar from "./components/leftSidebar";
import CenterContent from "./components/centerContent";
import RightSideBar from "./components/rightSidebar";
import useModalStore from "@/states/zustand/sidebar";
import PerformanceModal from "./components/performanceModal";
import { useAdCreativeStore } from "@/states/zustand/adCreatives";
import { useMediaStore } from "@/states/zustand/editCreatives";
import CarouselLeftSideBar from "./components/carouselLeftSideBar";
import { MediaItem, CarouselMediaItems } from "../data/interface";


function classNames(...classes: string[]) {
    return classes.filter(Boolean).join(" "); 
}

export default function AdCreationInterface() {
    const [editMode, setEditMode] = useState<"single" | string>("single");
    const [isPerformanceModalOpen, setIsPerformanceModalOpen] = useState(false);
    const [minimumSpent, setMinimumSpent] = useState<number | string>("");

    const { singleMediaItem, selectedId, carouselMediaItem } = useMediaStore();
    const selectedSingleItem = singleMediaItem?.MediaItem.find((item) => item.id === selectedId)
    const selectedCarouselItem = carouselMediaItem?.find(item => item.id === selectedId)
    const { isOpen } = useModalStore();
    const { adCreative } = useAdCreativeStore();

    // Determine which item to pass to RightSideBar
    const selectedItemForPreview: MediaItem | CarouselMediaItems | undefined = selectedSingleItem || selectedCarouselItem;

    return (
        <>
            <div className="min-h-screen -mx-5 -mt-5">
                <CreateCreativeHeaders />
                <SubHeader editMode={editMode} setEditMode={setEditMode} classNames={classNames} />

                <div className="p-4 lg:pl-12 pr-8">
                    <div className="grid grid-cols-12 gap-2">
                        {
                            selectedSingleItem ?  <LeftSideBar
                            isOpen={isOpen}
                            selectedItem={selectedSingleItem}
                        /> : <CarouselLeftSideBar
                                isOpen={isOpen}
                                selectedItem={selectedCarouselItem}
                        />
                        }
                       
                        <CenterContent
                            isOpen={isOpen}
                           
                        />
                        <RightSideBar
                            isOpen={isOpen}
                            setIsPerformanceModalOpen={setIsPerformanceModalOpen}
                            currentAdCreative={adCreative}
                            selectedItem={selectedItemForPreview}
                           
                        />
                    </div>
                </div>
            </div>

            <PerformanceModal
                minimumSpent={minimumSpent}
                setMinimumSpent={setMinimumSpent}
                isPerformanceModalOpen={isPerformanceModalOpen}
                setIsPerformanceModalOpen={setIsPerformanceModalOpen}
                options={[]}
            />
        </>
    );
}