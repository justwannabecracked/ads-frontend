"use client";
import { useEffect, useState, useMemo } from "react";
import { Disclosure, Listbox, Transition } from "@headlessui/react";
import { Fragment } from "react";
import { AiOutlinePlus } from "react-icons/ai";
import { HiOutlineTrash } from "react-icons/hi2";
import { IoIosInformationCircleOutline } from "react-icons/io";
import { FaChevronDown, FaChevronRight, FaTrash } from "react-icons/fa";
import { RiSearch2Line } from "react-icons/ri";
import { IoCheckmark } from "react-icons/io5";
import { debounce } from "lodash";
import { MediaItem } from "@/app/dashboard/ads-creatives/data/interface";
import { useAdCreativeStore } from "@/states/zustand/adCreatives";
import { useMediaStore } from "@/states/zustand/editCreatives";
import PrimaryButton from "@/components/atoms/buttons";

const ctaOptions = [
  "Learn more",
  "Shop now",
  "Apply now",
  "Book travel",
  "Contact us",
  "Download",
  "Get quote",
  "Sign up",
  "Subscribe",
  "Watch more",
];

const adFormats = ["single", "carousel", "flexible"] as const;
type AdFormat = typeof adFormats[number]; // "single" | "carousel" | "flexible"

function classNames(...classes: string[]) {
  return classes.filter(Boolean).join(" ");
}

interface LeftSideBarProps {
  isOpen: boolean;
  selectedItem?: MediaItem;
}

const LeftSideBar = ({ isOpen, selectedItem }: LeftSideBarProps) => {
  const {
    setAdCreative,
    setSelectedMediaId,
    updateFormat,
    updatePrimaryText,
    updateHeadlines,
    updateDescriptions,
    updateCta,
    updateUrl,
    updateDisplay,
  } = useAdCreativeStore();

  const { editingInBulk, setShowConfirmation, toggleEditingInBulk, setIsBulkEditVisible, chosenIds, selectedId, setIsComplete, updateMediaItem } = useMediaStore();

  // State for form fields
  const [selectedAdFormat, setSelectedAdFormat] = useState<AdFormat | null>(null);
  const [selectedCTA, setSelectedCTA] = useState<string>("");
  const [primaryTexts, setPrimaryTexts] = useState<string[]>([""]);
  const [headlines, setHeadlines] = useState<string[]>([""]);
  const [descriptions, setDescriptions] = useState<string[]>([""]);
  const [url, setUrl] = useState<string>("");
  const [display, setDisplay] = useState<string>("");
  const [primaryTextCounts, setPrimaryTextCounts] = useState<number[]>([0]);
  const [headlineCounts, setHeadlineCounts] = useState<number[]>([0]);
  const [descriptionCounts, setDescriptionCounts] = useState<number[]>([0]);

  // Completion states for each section
  const [isAboutAdComplete, setIsAboutAdComplete] = useState(false);
  const [isCreativeSetupComplete, setIsCreativeSetupComplete] = useState(false);
  const [isDestinationComplete, setIsDestinationComplete] = useState(false);

  const PRIMARY_TEXT_MAX = 1000;
  const HEADLINE_MAX = 120;
  const DESCRIPTION_MAX = 240;

  // Memoize selectedItem to prevent unnecessary updates
  const memoizedSelectedItem = useMemo(() => {
    if (!selectedItem) return null;
    return {
      id: selectedItem.id,
      cta: selectedItem.cta,
      primaryText: selectedItem.primaryText,
      headlines: selectedItem.headlines,
      descriptions: selectedItem.descriptions,
      url: selectedItem.url,
      display: selectedItem.display,
      title: selectedItem.title,
      media: selectedItem.media,
    };
  }, [
    selectedItem?.id,
    selectedItem?.cta,
    selectedItem?.primaryText,
    selectedItem?.headlines,
    selectedItem?.descriptions,
    selectedItem?.url,
    selectedItem?.display,
    selectedItem?.title,
    selectedItem?.media,
  ]);

  // Sync local state with selectedItem and update adCreativeStore
  useEffect(() => {
    if (memoizedSelectedItem) {
      setSelectedMediaId(memoizedSelectedItem.id);
      setAdCreative({
       
        primaryText: memoizedSelectedItem.primaryText?.length ? memoizedSelectedItem.primaryText : [""],
        headlines: memoizedSelectedItem.headlines?.length ? memoizedSelectedItem.headlines : [""],
        descriptions: memoizedSelectedItem.descriptions?.length ? memoizedSelectedItem.descriptions : [""],
        cta: memoizedSelectedItem.cta || "",
        url: memoizedSelectedItem.url || "",
        display: memoizedSelectedItem.display || "",
        title: memoizedSelectedItem.title || "",
        media: memoizedSelectedItem.media ? [memoizedSelectedItem.media] : [""],
      });
     
      setSelectedCTA(memoizedSelectedItem.cta || "");
      setPrimaryTexts(memoizedSelectedItem.primaryText?.length ? memoizedSelectedItem.primaryText : [""]);
      setHeadlines(memoizedSelectedItem.headlines?.length ? memoizedSelectedItem.headlines : [""]);
      setDescriptions(memoizedSelectedItem.descriptions?.length ? memoizedSelectedItem.descriptions : [""]);
      setUrl(memoizedSelectedItem.url || "");
      setDisplay(memoizedSelectedItem.display || "");
      setPrimaryTextCounts(
        (memoizedSelectedItem.primaryText?.length ? memoizedSelectedItem.primaryText : [""]).map(
          (text) => text.length
        )
      );
      setHeadlineCounts(
        (memoizedSelectedItem.headlines?.length ? memoizedSelectedItem.headlines : [""]).map(
          (headline) => headline.length
        )
      );
      setDescriptionCounts(
        (memoizedSelectedItem.descriptions?.length ? memoizedSelectedItem.descriptions : [""]).map(
          (desc) => desc.length
        )
      );
    } else {
      setSelectedMediaId(null);
      setSelectedAdFormat(null); // Reset to null when no item is selected
    }
  }, [memoizedSelectedItem, setAdCreative, setSelectedMediaId]);

  // Update adCreativeStore when local state changes
  useEffect(() => {
    if (selectedAdFormat) {
      updateFormat(selectedAdFormat); // Only call updateFormat if selectedAdFormat is not null
    }
    updatePrimaryText(primaryTexts);
    updateHeadlines(headlines);
    updateDescriptions(descriptions);
    updateCta(selectedCTA);
    updateUrl(url);
    updateDisplay(display);
  }, [
    selectedAdFormat,
    primaryTexts,
    headlines,
    descriptions,
    selectedCTA,
    url,
    display,
    updateFormat,
    updatePrimaryText,
    updateHeadlines,
    updateDescriptions,
    updateCta,
    updateUrl,
    updateDisplay,
  ]);

  // Completion logic for About Ad section
  useEffect(() => {
    setIsAboutAdComplete(!!selectedAdFormat);
  }, [selectedAdFormat]);

  // Debounced completion logic for Creative Setup section
  useEffect(() => {
    const checkCreativeSetupComplete = debounce(() => {
      const hasPrimaryText = primaryTexts.some((text) => text.trim().length > 0);
      const hasHeadline = headlines.some((headline) => headline.trim().length > 0);
      const hasDescription = descriptions.some((desc) => desc.trim().length > 0);
      setIsCreativeSetupComplete(hasPrimaryText && hasHeadline && hasDescription);
    }, 300);

    checkCreativeSetupComplete();

    return () => checkCreativeSetupComplete.cancel();
  }, [primaryTexts, headlines, descriptions]);

  // Debounced completion logic for Destination section
  useEffect(() => {
    const checkDestinationComplete = debounce(() => {
      setIsDestinationComplete(!!selectedCTA && url.trim().length > 0);
    }, 300);

    checkDestinationComplete();

    return () => checkDestinationComplete.cancel();
  }, [selectedCTA, url]);

  // Update isCompleted status based on completion states
  useEffect(() => {
    const isItemComplete = isAboutAdComplete && isCreativeSetupComplete && isDestinationComplete;
    if (editingInBulk) {
      chosenIds.forEach((id) => {
        setIsComplete(id, isItemComplete);
      });
    } else if (selectedId) {
      setIsComplete(selectedId, isItemComplete);
    }
  }, [isAboutAdComplete, isCreativeSetupComplete, isDestinationComplete, editingInBulk, chosenIds, selectedId, setIsComplete]);

  // Input update functions
  const addPrimaryText = () => {
    setPrimaryTexts([...primaryTexts, ""]);
    setPrimaryTextCounts([...primaryTextCounts, 0]);
  };

  const addHeadline = () => {
    setHeadlines([...headlines, ""]);
    setHeadlineCounts([...headlineCounts, 0]);
  };

  const addDescription = () => {
    setDescriptions([...descriptions, ""]);
    setDescriptionCounts([...descriptionCounts, 0]);
  };

  const removePrimaryText = (index: number) => {
    setPrimaryTexts(primaryTexts.filter((_, i) => i !== index));
    setPrimaryTextCounts(primaryTextCounts.filter((_, i) => i !== index));
  };

  const removeHeadline = (index: number) => {
    const newHeadlines = headlines.filter((_, i) => i !== index);
    setHeadlines(newHeadlines.length > 0 ? newHeadlines : [""]);
    setHeadlineCounts(headlineCounts.filter((_, i) => i !== index));
  };

  const removeDescription = (index: number) => {
    setDescriptions(descriptions.filter((_, i) => i !== index));
    setDescriptionCounts(descriptionCounts.filter((_, i) => i !== index));
  };

  const updatePrimaryTextValue = (index: number, value: string) => {
    const newValue = value.slice(0, PRIMARY_TEXT_MAX);
    const newTexts = [...primaryTexts];
    newTexts[index] = newValue;
    setPrimaryTexts(newTexts);

    const newCounts = [...primaryTextCounts];
    newCounts[index] = newValue.length;
    setPrimaryTextCounts(newCounts);
  };

  const updateHeadlineValue = (index: number, value: string) => {
    const newValue = value.slice(0, HEADLINE_MAX);
    const newHeadlines = [...headlines];
    newHeadlines[index] = newValue;
    setHeadlines(newHeadlines);

    const newCounts = [...headlineCounts];
    newCounts[index] = newValue.length;
    setHeadlineCounts(newCounts);
  };

  const updateDescriptionValue = (index: number, value: string) => {
    const newValue = value.slice(0, DESCRIPTION_MAX);
    const newDescriptions = [...descriptions];
    newDescriptions[index] = newValue;
    setDescriptions(newDescriptions);

    const newCounts = [...descriptionCounts];
    newCounts[index] = newValue.length;
    setDescriptionCounts(newCounts);
  };

  const handleApplyChanges = () => {
    if (editingInBulk && chosenIds.length > 0) {
      chosenIds.forEach((id) => {
        updateMediaItem(id, {
          primaryText: primaryTexts,
          headlines,
          descriptions,
          cta: selectedCTA,
          url,
          display,
        });
        const isItemComplete = isAboutAdComplete && isCreativeSetupComplete && isDestinationComplete;
        setIsComplete(id, isItemComplete);
      });
      setShowConfirmation(true);
    }
  };

  return (
    <div className={`space-y-2 ${isOpen ? "col-span-4" : "col-span-4"}`}>
      <div className="bg-gray-200 rounded-sm w-full min-h-16 pb-2 rounded-md shadow-sm pr-4 py-1 mb-3 flex items-start gap-2">
        <div className={`w-2 ${editingInBulk ? "h-20" : "h-12 mt-1"} bg-green-900`} />
        <IoIosInformationCircleOutline className="text-green-800" size={39} />
        <div className="flex flex-col items-end mt-3">
          <p className="text-xs font-light text-gray-600">
            You're in <span className="text-green-900 font-semibold">{editingInBulk ? "Bulk Edit Mode." : "Single Edit Mode."}</span>{" "}
            {editingInBulk ? "All changes will be applied to all the media selected" : "Select an asset to edit its details, or switch to"}{" "}
            <span>{editingInBulk ? "" : "Bulk Edit to update multiple assets at once"}</span>
          </p>
          {editingInBulk && (
            <button
              disabled={!isAboutAdComplete || !isCreativeSetupComplete || !isDestinationComplete}
              onClick={handleApplyChanges}
              className={`h-10 px-4 ${(isAboutAdComplete && isCreativeSetupComplete && isDestinationComplete) ? "bg-teal-700" : "bg-gray-300"} text-white rounded-full`}
            >
              Apply Changes
            </button>
          )}
        </div>
      </div>
      <Disclosure defaultOpen={false}>
        {({ open }) => (
          <div className="bg-white rounded-lg border border-gray-200">
            <Disclosure.Button className="flex items-center justify-between w-full p-4 hover:bg-gray-50">
              <div className="flex items-center gap-3">
                <div
                  className={`w-5 h-5 rounded-full border-2 p-0.5 flex items-center justify-center ${
                    isAboutAdComplete ? "border-green-600" : "border-gray-400"
                  }`}
                >
                  <IoCheckmark className={isAboutAdComplete ? "text-green-600" : "text-gray-400"} />
                </div>
                <span className="font-semibold text-sm text-gray-800">About Ad</span>
              </div>
              <FaChevronRight
                fill="gray"
                className={classNames("w-2 h-5 transition-transform", open ? "rotate-90" : "")}
              />
            </Disclosure.Button>
            <Disclosure.Panel className="p-4 border-t border-gray-200">
              <div className="space-y-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <label className="text-xs font-medium text-gray-700">Ad format</label>
                    <IoIosInformationCircleOutline className="w-4 h-4 text-gray-600" />
                  </div>
                  <Listbox value={selectedAdFormat} onChange={setSelectedAdFormat}>
                    <div className="relative">
                      <Listbox.Button className="relative w-full cursor-default rounded-md border border-gray-300 bg-white py-2 pl-3 pr-10 text-left shadow-sm focus:border-green-600 focus:outline-none focus:ring-1 focus:ring-green-600 sm:text-sm">
                        <span className="block truncate text-sm text-gray-700">
                          {selectedAdFormat || "Select ad format"}
                        </span>
                        <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2">
                          <FaChevronDown className="h-3 w-5 text-gray-400" />
                        </span>
                      </Listbox.Button>
                      <Transition
                        as={Fragment}
                        leave="transition ease-in duration-100"
                        leaveFrom="opacity-100"
                        leaveTo="opacity-0"
                      >
                        <Listbox.Options className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
                          {adFormats.map((format) => (
                            <Listbox.Option
                              key={format}
                              className={({ active }) =>
                                classNames(
                                  active ? "bg-green-100 text-green-700" : "text-gray-700",
                                  "relative cursor-default select-none py-2 pl-3 pr-9 text-sm"
                                )
                              }
                              value={format}
                            >
                              {({ selected }) => (
                                <span
                                  className={classNames(
                                    selected ? "font-semibold" : "font-normal",
                                    "block truncate"
                                  )}
                                >
                                  {format}
                                </span>
                              )}
                            </Listbox.Option>
                          ))}
                        </Listbox.Options>
                      </Transition>
                    </div>
                  </Listbox>
                </div>
              </div>
            </Disclosure.Panel>
          </div>
        )}
      </Disclosure>

      {/* Rest of the component (Creative Setup and Destination sections) remains unchanged */}
      <Disclosure defaultOpen={true}>
        {({ open }) => (
          <div className="bg-white rounded-lg border border-gray-200">
            <Disclosure.Button className="flex items-center justify-between w-full p-4 hover:bg-gray-50">
              <div className="flex items-center gap-3">
                <div
                  className={`w-5 h-5 rounded-full border-2 p-0.5 flex items-center justify-center ${
                    isCreativeSetupComplete ? "border-green-600" : "border-gray-400"
                  }`}
                >
                  <IoCheckmark className={isCreativeSetupComplete ? "text-green-600" : "text-gray-400"} />
                </div>
                <span className="font-semibold text-sm text-gray-800">Creative Setup</span>
              </div>
              <FaChevronRight
                fill="gray"
                className={classNames("w-2 h-5 transition-transform", open ? "rotate-90" : "")}
              />
            </Disclosure.Button>
            <Disclosure.Panel className="p-4 border-t border-gray-200">
              <div className="space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <label className="text-sm font-medium text-gray-700">Primary Text</label>
                      <IoIosInformationCircleOutline className="w-5 h-5 text-gray-600" />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-600">{primaryTexts.length} of 5</span>
                      <button
                        onClick={addPrimaryText}
                        type="button"
                        className="flex items-center gap-1 px-3 py-1 text-sm text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 disabled:opacity-50"
                        disabled={primaryTexts.length >= 5}
                      >
                        <AiOutlinePlus className="w-4 h-4 text-gray-600" />
                        Add
                      </button>
                    </div>
                  </div>
                  <div className="space-y-3">
                    {primaryTexts.map((text, index) => (
                      <div key={index} className="relative">
                        <textarea
                          placeholder={index === 0 ? "Tell people what the ad is about." : "Add another primary text."}
                          value={text}
                          onChange={(e) => updatePrimaryTextValue(index, e.target.value)}
                          className={classNames(
                            "w-full px-4 py-3 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-green-600 text-sm",
                            primaryTextCounts[index] >= PRIMARY_TEXT_MAX
                              ? "bg-gray-50 border-gray-400"
                              : "border-gray-300"
                          )}
                          rows={3}
                        />
                        {index > 0 && (
                          <button
                            onClick={() => removePrimaryText(index)}
                            type="button"
                            className="absolute top-3 right-3 p-1 text-gray-500 hover:text-gray-700"
                          >
                            <HiOutlineTrash className="w-5 h-5" />
                          </button>
                        )}
                        <p className="text-xs text-gray-600 mt-1">
                          {primaryTextCounts[index]}/{PRIMARY_TEXT_MAX} characters
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <label className="text-sm font-medium text-gray-700">Headline</label>
                      <IoIosInformationCircleOutline className="w-5 h-5 text-gray-600" />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-600">{headlines.length} of 5</span>
                      <button
                        onClick={addHeadline}
                        type="button"
                        className="flex items-center gap-1 px-3 py-1 text-sm text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 disabled:opacity-50"
                        disabled={headlines.length >= 5}
                      >
                        <AiOutlinePlus className="w-4 h-4 text-gray-600" />
                        Add
                      </button>
                    </div>
                  </div>
                  <div className="space-y-3">
                    {headlines.map((headline, index) => (
                      <div key={index} className="relative">
                        <input
                          type="text"
                          placeholder={headlines.length <= 1 ? "Enter ad headline" : "Add another headline"}
                          value={headline}
                          onChange={(e) => updateHeadlineValue(index, e.target.value)}
                          className={classNames(
                            "w-full px-4 py-3 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-green-600 text-sm",
                            headlineCounts[index] >= HEADLINE_MAX ? "bg-gray-50 border-gray-400" : "border-gray-300"
                          )}
                        />
                        {index > 0 && (
                          <button
                            onClick={() => removeHeadline(index)}
                            type="button"
                            className="absolute top-3 right-3 p-1 text-gray-500 hover:text-gray-700"
                          >
                            <HiOutlineTrash className="w-5 h-5" />
                          </button>
                        )}
                        <p className="text-xs text-gray-600 mt-1">
                          {headlineCounts[index]}/{HEADLINE_MAX} characters
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <label className="text-sm font-medium text-gray-700">Description</label>
                      <IoIosInformationCircleOutline className="w-5 h-5 text-gray-600" />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-600">{descriptions.length} of 5</span>
                      <button
                        onClick={addDescription}
                        type="button"
                        className="flex items-center gap-1 px-3 py-1 text-sm text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 disabled:opacity-50"
                        disabled={descriptions.length >= 5}
                      >
                        <AiOutlinePlus className="w-4 h-4 text-gray-600" />
                        Add
                      </button>
                    </div>
                  </div>
                  <div className="space-y-3">
                    {descriptions.map((description, index) => (
                      <div key={index} className="relative">
                        <textarea
                          placeholder={index === 0 ? "Add an ad description." : "Add another description."}
                          value={description}
                          onChange={(e) => updateDescriptionValue(index, e.target.value)}
                          className={classNames(
                            "w-full px-4 py-3 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-green-600 text-sm",
                            descriptionCounts[index] >= DESCRIPTION_MAX
                              ? "bg-gray-50 border-gray-400"
                              : "border-gray-300"
                          )}
                          rows={3}
                        />
                        {index > 0 && (
                          <button
                            onClick={() => removeDescription(index)}
                            type="button"
                            className="absolute top-3 right-3 p-1 text-gray-500 hover:text-gray-700"
                          >
                            <FaTrash className="w-4 h-4" />
                          </button>
                        )}
                        <p className="text-xs text-gray-600 mt-1">
                          {descriptionCounts[index]}/{DESCRIPTION_MAX} characters
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Disclosure.Panel>
          </div>
        )}
      </Disclosure>

      <Disclosure defaultOpen={true}>
        {({ open }) => (
          <div className="bg-white rounded-lg border border-gray-200">
            <Disclosure.Button className="flex items-center justify-between w-full p-4 hover:bg-gray-50">
              <div className="flex items-center gap-3">
                <div
                  className={`w-5 h-5 rounded-full border-2 p-0.5 flex items-center justify-center ${
                    isDestinationComplete ? "border-green-600" : "border-gray-400"
                  }`}
                >
                  <IoCheckmark className={isDestinationComplete ? "text-green-600" : "text-gray-400"} />
                </div>
                <span className="font-semibold text-sm text-gray-800">Destination</span>
              </div>
              <FaChevronRight
                fill="gray"
                className={classNames("w-2 h-5 transition-transform", open ? "rotate-90" : "")}
              />
            </Disclosure.Button>
            <Disclosure.Panel className="p-4 border-t border-gray-200">
              <div className="space-y-6">
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <label className="text-sm font-medium text-gray-700">CTA</label>
                    <IoIosInformationCircleOutline className="w-5 h-5 text-gray-600" />
                  </div>
                  <Listbox value={selectedCTA} onChange={setSelectedCTA}>
                    <div className="relative">
                      <Listbox.Button className="relative w-full cursor-default rounded-md border border-gray-300 bg-white py-3 px-3 text-left shadow-sm focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-green-600 text-sm">
                        <span className="block truncate text-gray-600">{selectedCTA || "Select CTA"}</span>
                        <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2">
                          <FaChevronDown className="h-4 w-4 text-gray-400" />
                        </span>
                      </Listbox.Button>
                      <Transition
                        as={Fragment}
                        leave="transition ease-in duration-100"
                        leaveFrom="opacity-100"
                        leaveTo="opacity-0"
                      >
                        <Listbox.Options className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm scrollbar-hide">
                          <div className="p-2">
                            <div className="relative">
                              <RiSearch2Line className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" />
                              <input
                                type="text"
                                placeholder="Search CTA"
                                className="w-full pl-10 pr-3 py-2 border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-green-600 rounded-md"
                              />
                            </div>
                          </div>
                          <div className="max-h-48 overflow-auto custom-scrollbar">
                            {ctaOptions.map((cta) => (
                              <Listbox.Option
                                key={cta}
                                className={({ active }) =>
                                  classNames(
                                    active ? "bg-green-100 text-gray-800" : "text-gray-700",
                                    "relative cursor-default select-none py-2 px-4 text-sm"
                                  )
                                }
                                value={cta}
                              >
                                {({ selected }) => (
                                  <span
                                    className={classNames(
                                      selected ? "font-semibold" : "font-normal",
                                      "block truncate"
                                    )}
                                  >
                                    {cta}
                                  </span>
                                )}
                              </Listbox.Option>
                            ))}
                          </div>
                        </Listbox.Options>
                      </Transition>
                    </div>
                  </Listbox>
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <label className="text-sm font-medium text-gray-700">Destination URL</label>
                    <IoIosInformationCircleOutline className="w-5 h-5 text-gray-600" />
                  </div>
                  <input
                    type="text"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="Enter destination URL"
                    className="w-full px-4 py-3 border border-gray-300 rounded-md text-sm focus:outline-none shadow-sm focus:ring-2 focus:ring-green-600 focus:border-green-600"
                  />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <label className="text-sm font-medium text-gray-700">Display URL (Optional)</label>
                    <IoIosInformationCircleOutline className="w-5 h-5 text-gray-600" />
                  </div>
                  <input
                    type="text"
                    value={display}
                    onChange={(e) => setDisplay(e.target.value)}
                    placeholder="Enter display URL"
                    className="w-full px-4 py-3 border border-gray-300 rounded-md shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-green-600"
                  />
                </div>
              </div>
            </Disclosure.Panel>
          </div>
        )}
      </Disclosure>
    </div>
  );
};

export default LeftSideBar;