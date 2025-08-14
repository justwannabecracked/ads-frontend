"use client"

import { classNames } from "@/lib/util"
import { adsInterface } from "../../data/interface"
import { useState } from "react"
import { IoCheckmark } from "react-icons/io5"
import AdsHeader from "./AdsHeader"
import { useAdCreativeStore } from "@/states/zustand/adCreatives"

type Prop = {
    data: adsInterface[]
}

const Headlines = ({ data }: Prop) => {
    const { updateHeadlines } = useAdCreativeStore();

    // Initialize state as an array of form data
    const [forms, setForms] = useState<adsInterface[]>(data.map(item => ({
        ...item,
        selected: false
    })))

    // Handle textarea change for a specific item
    const handleInputChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
        setForms((prev) =>
            prev.map((item, i) =>
                i === index ? { ...item, text: e.target.value } : item
            )
        )
    }

    // Handle form submission for a specific item
    const handleSubmit = (index: number, e: React.FormEvent) => {
        e.preventDefault()
        // Toggle the selected state for the specific item
        setForms((prev) =>
            prev.map((item, i) =>
                i === index ? { ...item, selected: !item.selected } : item
            )
        )

        // Get the updated list of selected headlines
        const updatedForms = forms.map((item, i) =>
            i === index ? { ...item, selected: !item.selected } : item
        )
        const selectedHeadlines = updatedForms
            .filter((item) => item.selected)
            .map((item) => item.text)

        // Update the store with selected headlines, or a default placeholder if none are selected
        updateHeadlines(selectedHeadlines.length > 0 ? selectedHeadlines : [""])

        console.log("Selected headlines:", selectedHeadlines.length > 0 ? selectedHeadlines : [""])
    }

    return (
        <div className="flex flex-col bg-white">
            <AdsHeader />
            {forms.map((item, index) => (
                <form
                    key={item.id}
                    onSubmit={(e) => handleSubmit(index, e)}
                    className=""
                >
                    <div
                        className={classNames(
                            "rounded-lg p-4 flex items-center gap-20"
                        )}
                    >
                        <div className="w-[55%] relative">
                            <input
                                className={classNames(
                                    "w-full text-sm text-gray-900 resize-none px-4 py-3 rounded-xl",
                                    item.selected
                                        ? "border-green-300 bg-white border-2 focus:outline-green-600"
                                        : "border-gray-200 border-2 focus:outline-none"
                                )}
                                value={item.text}
                                onChange={(e) => handleInputChange(index, e)}
                            />
                            <label className="flex items-center gap-2 cursor-pointer absolute right-6 bottom-4">
                                <input
                                    type="checkbox"
                                    checked={item.selected}
                                    onChange={(e) => handleSubmit(index, e)}
                                    className="hidden"
                                />
                                <div
                                    className={classNames(
                                        "w-4 h-4 border rounded flex items-center justify-center",
                                        item.selected
                                            ? "bg-green-800 border-green-800"
                                            : "border-gray-300"
                                    )}
                                >
                                    {item.selected && (
                                        <IoCheckmark className="w-4 h-4 text-white" />
                                    )}
                                </div>
                                <span className="text-xs text-gray-600">Add</span>
                            </label>
                        </div>
                        <span className="text-sm font-medium">
                            {item.roas.toFixed(2)}
                        </span>
                        <span className="text-sm font-medium">
                            ${item.amountSpent.toFixed(2)}
                        </span>
                    </div>
                </form>
            ))}
        </div>
    )
}

export default Headlines