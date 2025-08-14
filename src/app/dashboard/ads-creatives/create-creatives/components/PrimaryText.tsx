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

const PrimaryText = ({ data }: Prop) => {
    const { updatePrimaryText } = useAdCreativeStore();

    // Initialize state as an array of form data
    const [forms, setForms] = useState<adsInterface[]>(data.map(item => ({
        ...item,
        selected: false
    })))

    // Handle textarea change for a specific item
    const handleInputChange = (index: number, e: React.ChangeEvent<HTMLTextAreaElement>) => {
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

        // Get the updated list of selected descriptions
        const updatedForms = forms.map((item, i) =>
            i === index ? { ...item, selected: !item.selected } : item
        )
        const selectedDescriptions = updatedForms
            .filter((item) => item.selected)
            .map((item) => item.text)

        // Update the store with selected descriptions, or a default placeholder if none are selected
        updatePrimaryText(selectedDescriptions.length > 0 ? selectedDescriptions : [""])

        console.log("Selected descriptions:", selectedDescriptions.length > 0 ? selectedDescriptions : [""])
    }

    return (
        <div className="flex flex-col bg-white">
            <AdsHeader />
            {forms.map((item, index) => (
                <form
                    key={item.id}
                    onSubmit={(e) => handleSubmit(index, e)}
                    className="-mb-3"
                >
                    <div
                        className={classNames(
                            "rounded-lg p-4 flex items-center gap-20"
                        )}
                    >
                        <div className="w-[55%] relative">
                            <textarea
                                className={classNames(
                                    "w-full text-sm text-gray-900 resize-none p-4 rounded-xl",
                                    item.selected
                                        ? "border-green-300 bg-white border-2 focus:outline-green-600"
                                        : "border-gray-200 border-2 focus:outline-none"
                                )}
                                value={item.text}
                                onChange={(e) => handleInputChange(index, e)}
                                rows={4}
                            />
                            <label className="flex items-center gap-2 cursor-pointer absolute right-6 bottom-3">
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

export default PrimaryText