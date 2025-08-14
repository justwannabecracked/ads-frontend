"use client";
import { useEffect, useState, useMemo, useCallback, useRef } from "react";
import { Disclosure, Listbox, Transition } from "@headlessui/react";
import { Fragment } from "react";
import { AiOutlinePlus } from "react-icons/ai";
import { HiOutlineTrash } from "react-icons/hi2";
import { IoIosInformationCircleOutline } from "react-icons/io";
import { FaChevronDown, FaChevronRight, FaTrash } from "react-icons/fa";
import { RiDraggable, RiSearch2Line } from "react-icons/ri";
import { IoCheckmark } from "react-icons/io5";
import { debounce } from "lodash";
import {
  CarouselMediaItems,
  CarouselItem,
} from "@/app/dashboard/ads-creatives/data/interface";
import { useAdCreativeStore } from "@/states/zustand/adCreatives";
import { useMediaStore } from "@/states/zustand/editCreatives";
import PrimaryButton from "@/components/atoms/buttons";
import { ChevronRightIcon } from "@heroicons/react/solid";
import toast from "react-hot-toast";

const ctaOptions = [
  "None",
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
type AdFormat = (typeof adFormats)[number];

function classNames(...classes: string[]) {
  return classes.filter(Boolean).join(" ");
}

interface LeftSideBarProps {
  isOpen: boolean;
  selectedItem?: CarouselMediaItems;
}

const CarouselLeftSideBar = ({ isOpen, selectedItem }: LeftSideBarProps) => {
  const {
    adCreative,
    setAdCreative,
    setSelectedMediaId,
    updateFormat,
    updatePrimaryText,
    updateHeadlines,
    updateDescriptions,
    updateCta,
  } = useAdCreativeStore();

  const {
    editingInBulk,
    setShowConfirmation,
    toggleEditingInBulk,
    setIsBulkEditVisible,
    chosenIds,
    selectedId,
    setIsComplete,
    updateCarouselMediaItem,
    addCarouselMediaItem,
    setCarouselMediaItems,
  } = useMediaStore();

  // Local state for form fields
  const [selectedAdFormat, setSelectedAdFormat] =
    useState<AdFormat>("carousel");
  const [selectedCTA, setSelectedCTA] = useState<string>("");
  const [primaryText, setPrimaryText] = useState<string>("");
  const [expandedCards, setExpandedCards] = useState<Set<string | number>>(
    new Set()
  );
  const [selectedCardId, setSelectedCardId] = useState<string | number | null>(
    null
  );
  const [carouselItemStates, setCarouselItemStates] = useState<
    Record<
      string | number,
      { headlines: string; descriptions: string; url: string }
    >
  >({});
  const [newlyAddedCards, setNewlyAddedCards] = useState<Set<string | number>>(
    new Set()
  );

  // Refs to prevent infinite loops and track sync state
  const isUpdatingFromStore = useRef(false);
  const lastSyncedPrimaryText = useRef<string>("");
  const lastSyncedCTA = useRef<string>("");
  const lastSyncedHeadline = useRef<string>("");
  const lastSyncedDescription = useRef<string>("");
  const lastSyncedUrl = useRef<string>("");

  // Completion states
  const [isAboutAdComplete, setIsAboutAdComplete] = useState(false);
  const [isCreativeSetupComplete, setIsCreativeSetupComplete] = useState(false);
  const [isDestinationComplete, setIsDestinationComplete] = useState(false);

  const PRIMARY_TEXT_MAX = 1000;
  const HEADLINE_MAX = 120;
  const DESCRIPTION_MAX = 240;

  // Memoize selectedItem to prevent reference changes
  const memoizedSelectedItem = useMemo(() => selectedItem, [selectedItem?.id]);

  // Sync primaryText with useAdCreativeStore
  useEffect(() => {
    if (isUpdatingFromStore.current) return;

    const newPrimaryText = adCreative.primaryText[0] || "";
    if (
      newPrimaryText !== lastSyncedPrimaryText.current &&
      newPrimaryText !== primaryText &&
      memoizedSelectedItem
    ) {
      console.log("Syncing primary text to carousel:", newPrimaryText);
      lastSyncedPrimaryText.current = newPrimaryText;
      isUpdatingFromStore.current = true;
      setPrimaryText(newPrimaryText);
      setCarouselMediaItems({
        ...memoizedSelectedItem,
        primaryText: newPrimaryText,
      });
      isUpdatingFromStore.current = false;
    }
  }, [
    adCreative.primaryText,
    memoizedSelectedItem,
    setCarouselMediaItems,
    primaryText,
  ]);

  // Sync CTA with useAdCreativeStore
  useEffect(() => {
    if (isUpdatingFromStore.current) return;

    const newCTA = adCreative.cta || "";
    if (
      newCTA !== lastSyncedCTA.current &&
      newCTA !== selectedCTA &&
      memoizedSelectedItem
    ) {
      console.log("Syncing CTA to carousel:", newCTA);
      lastSyncedCTA.current = newCTA;
      isUpdatingFromStore.current = true;
      setSelectedCTA(newCTA);
      setCarouselMediaItems({
        ...memoizedSelectedItem,
        cta: newCTA,
      });
      isUpdatingFromStore.current = false;
    }
  }, [
    adCreative.cta,
    memoizedSelectedItem,
    selectedCTA,
    setCarouselMediaItems,
  ]);

  // Sync headline with the selected card only when adCreative.headlines changes
  useEffect(() => {
    if (isUpdatingFromStore.current || !selectedCardId || !memoizedSelectedItem)
      return;

    const newHeadline = adCreative.headlines[0] || "";
    if (newHeadline !== lastSyncedHeadline.current) {
      console.log(`Syncing headline to card ${selectedCardId}:`, newHeadline);
      lastSyncedHeadline.current = newHeadline;
      isUpdatingFromStore.current = true;
      setCarouselItemStates((prev) => ({
        ...prev,
        [selectedCardId]: {
          ...prev[selectedCardId],
          headlines: newHeadline,
        },
      }));
      updateCarouselMediaItem(selectedCardId, { headlines: newHeadline });
      isUpdatingFromStore.current = false;
    }
  }, [
    adCreative.headlines,
    selectedCardId,
    memoizedSelectedItem,
    updateCarouselMediaItem,
  ]);

  // Sync description with the selected card only when adCreative.descriptions changes
  useEffect(() => {
    if (isUpdatingFromStore.current || !selectedCardId || !memoizedSelectedItem)
      return;

    const newDescription = adCreative.descriptions[0] || "";
    if (newDescription !== lastSyncedDescription.current) {
      console.log(
        `Syncing description to card ${selectedCardId}:`,
        newDescription
      );
      lastSyncedDescription.current = newDescription;
      isUpdatingFromStore.current = true;
      setCarouselItemStates((prev) => ({
        ...prev,
        [selectedCardId]: {
          ...prev[selectedCardId],
          descriptions: newDescription,
        },
      }));
      updateCarouselMediaItem(selectedCardId, { descriptions: newDescription });
      isUpdatingFromStore.current = false;
    }
  }, [
    adCreative.descriptions,
    selectedCardId,
    memoizedSelectedItem,
    updateCarouselMediaItem,
  ]);

  // Sync url with the selected card only when adCreative.url changes
  useEffect(() => {
    if (isUpdatingFromStore.current || !selectedCardId || !memoizedSelectedItem)
      return;

    const newUrl = adCreative.url || "";
    if (newUrl !== lastSyncedUrl.current) {
      console.log(`Syncing url to card ${selectedCardId}:`, newUrl);
      lastSyncedUrl.current = newUrl;
      isUpdatingFromStore.current = true;
      setCarouselItemStates((prev) => ({
        ...prev,
        [selectedCardId]: {
          ...prev[selectedCardId],
          url: newUrl,
        },
      }));
      updateCarouselMediaItem(selectedCardId, { url: newUrl });
      isUpdatingFromStore.current = false;
    }
  }, [
    adCreative.url,
    selectedCardId,
    memoizedSelectedItem,
    updateCarouselMediaItem,
  ]);

  // Initialize states when selectedItem changes
  useEffect(() => {
    if (memoizedSelectedItem) {
      const initialStates: Record<
        string | number,
        { headlines: string; descriptions: string; url: string }
      > = {};
      memoizedSelectedItem.MediaItem.forEach((item) => {
        initialStates[item.id] = {
          headlines: item.headlines || "",
          descriptions: item.descriptions || "",
          url: item.url || "",
        };
      });
      setCarouselItemStates(initialStates);
      setSelectedCTA(memoizedSelectedItem.cta || "");
      setPrimaryText(memoizedSelectedItem.primaryText || "");
      setSelectedMediaId(memoizedSelectedItem.id);
      lastSyncedPrimaryText.current = memoizedSelectedItem.primaryText || "";
      lastSyncedCTA.current = memoizedSelectedItem.cta || "";
      // Reset synced values for new selected item
      lastSyncedHeadline.current = "";
      lastSyncedDescription.current = "";
      lastSyncedUrl.current = "";
    }
  }, [memoizedSelectedItem, setSelectedMediaId]);

  // Initialize states when MediaItem array changes (for new items added)
  useEffect(() => {
    if (memoizedSelectedItem) {
      const currentStateKeys = Object.keys(carouselItemStates);
      const mediaItemIds = memoizedSelectedItem.MediaItem.map((item) =>
        item.id.toString()
      );

      // Check for new media items
      const newItems = memoizedSelectedItem.MediaItem.filter(
        (item) => !currentStateKeys.includes(item.id.toString())
      );

      if (newItems.length > 0) {
        console.log(
          `Adding ${newItems.length} new carousel items to local state`
        );
        toast.success(
          `${newItems.length} new card${
            newItems.length > 1 ? "s" : ""
          } added to carousel!`
        );
        setCarouselItemStates((prev) => {
          const updatedStates = { ...prev };
          newItems.forEach((item) => {
            updatedStates[item.id] = {
              headlines: item.headlines || adCreative.headlines[0] || "",
              descriptions:
                item.descriptions || adCreative.descriptions[0] || "",
              url: item.url || adCreative.url || "",
            };
          });
          return updatedStates;
        });

        // Automatically expand new cards
        setExpandedCards((prev) => {
          const newSet = new Set(prev);
          newItems.forEach((item) => newSet.add(item.id));
          return newSet;
        });

        // Track newly added cards
        setNewlyAddedCards((prev) => {
          const newSet = new Set(prev);
          newItems.forEach((item) => newSet.add(item.id));
          return newSet;
        });

        // Clear "new" status after 5 seconds
        setTimeout(() => {
          setNewlyAddedCards((prev) => {
            const newSet = new Set(prev);
            newItems.forEach((item) => newSet.delete(item.id));
            return newSet;
          });
        }, 5000);

        // Select the first new item
        if (newItems.length > 0) {
          setSelectedCardId(newItems[0].id);
        }
      }
    }
  }, [
    memoizedSelectedItem?.MediaItem,
    carouselItemStates,
    adCreative.headlines,
    adCreative.descriptions,
    adCreative.url,
  ]);

  // Check completion status
  const checkSectionCompletion = useCallback(() => {
    const aboutAdComplete = !!selectedAdFormat;
    setIsAboutAdComplete(aboutAdComplete);

    const allCardsComplete =
      memoizedSelectedItem?.MediaItem.every((card) => {
        const state = carouselItemStates[card.id];
        const isCardComplete =
          state?.headlines.trim().length > 0 &&
          state?.descriptions.trim().length > 0 &&
          state?.url.trim().length > 0;
        if (card.isCompleted !== isCardComplete) {
          updateCarouselMediaItem(card.id, { isCompleted: isCardComplete });
        }
        return isCardComplete;
      }) || false;
    setIsCreativeSetupComplete(allCardsComplete);

    const destinationComplete =
      primaryText.trim().length > 0 && selectedCTA.trim().length > 0;
    setIsDestinationComplete(destinationComplete);

    if (memoizedSelectedItem) {
      const isCarouselComplete =
        aboutAdComplete && allCardsComplete && destinationComplete;
      setIsComplete(memoizedSelectedItem.id, isCarouselComplete);
      if (memoizedSelectedItem.isCompleted !== isCarouselComplete) {
        console.log(
          `Updating carousel ${memoizedSelectedItem.id} completion:`,
          {
            aboutAdComplete,
            allCardsComplete,
            destinationComplete,
            isCarouselComplete,
            currentIsCompleted: memoizedSelectedItem.isCompleted,
          }
        );
        setCarouselMediaItems({
          ...memoizedSelectedItem,
          isCompleted: isCarouselComplete,
        });
      }
    }
  }, [
    memoizedSelectedItem,
    selectedAdFormat,
    carouselItemStates,
    primaryText,
    selectedCTA,
    setIsComplete,
    updateCarouselMediaItem,
    setCarouselMediaItems,
  ]);

  // Debounced completion check
  const debouncedCheckSectionCompletion = useMemo(
    () => debounce(checkSectionCompletion, 100),
    [checkSectionCompletion]
  );

  // Run completion check when relevant states change
  useEffect(() => {
    debouncedCheckSectionCompletion();
    return () => debouncedCheckSectionCompletion.cancel();
  }, [debouncedCheckSectionCompletion]);

  // Run immediate completion check
  useEffect(() => {
    checkSectionCompletion();
  }, [
    selectedAdFormat,
    carouselItemStates,
    primaryText,
    selectedCTA,
    checkSectionCompletion,
  ]);

  // Toggle card expansion and selection
  const toggleCard = (cardId: string | number) => {
    setExpandedCards((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(cardId)) {
        newSet.delete(cardId);
      } else {
        newSet.add(cardId);
      }
      return newSet;
    });
    if (selectedCardId !== cardId) {
      setSelectedCardId(cardId);
      console.log(`Selected card ${cardId} for editing`);
    }
  };

  // Debounced update function for carousel item fields
  const debouncedUpdateCarouselItem = useMemo(
    () =>
      debounce(
        (
          cardId: string | number,
          field: "headlines" | "descriptions" | "url",
          value: string
        ) => {
          console.log(`Updating card ${cardId} ${field}: ${value}`);
          updateCarouselMediaItem(cardId, { [field]: value });
        },
        300
      ),
    [updateCarouselMediaItem]
  );

  // Update carousel item field
  const updateCarouselItemField = (
    cardId: string | number,
    field: "headlines" | "descriptions" | "url",
    value: string
  ) => {
    setCarouselItemStates((prev) => ({
      ...prev,
      [cardId]: {
        ...prev[cardId],
        [field]: value,
      },
    }));
    debouncedUpdateCarouselItem(cardId, field, value);
  };

  // Handlers for input changes
  const handlePrimaryTextChange = (value: string) => {
    const newValue = value.slice(0, PRIMARY_TEXT_MAX);
    isUpdatingFromStore.current = true;
    setPrimaryText(newValue);
    updatePrimaryText([newValue]);
    if (memoizedSelectedItem) {
      setCarouselMediaItems({
        ...memoizedSelectedItem,
        primaryText: newValue,
      });
    }
    isUpdatingFromStore.current = false;
  };

  const handleCTAChange = (value: string) => {
    const newValue = value === "None" ? "" : value;
    isUpdatingFromStore.current = true;
    setSelectedCTA(newValue);
    updateCta(newValue);
    if (memoizedSelectedItem) {
      setCarouselMediaItems({
        ...memoizedSelectedItem,
        cta: newValue,
      });
    }
    isUpdatingFromStore.current = false;
  };

  const handleUrlChange = (cardId: string | number, value: string) => {
    updateCarouselItemField(cardId, "url", value);
  };

  const handleHeadlineChange = (cardId: string | number, value: string) => {
    const newValue = value.slice(0, HEADLINE_MAX);
    updateCarouselItemField(cardId, "headlines", newValue);
  };

  const handleDescriptionChange = (cardId: string | number, value: string) => {
    const newValue = value.slice(0, DESCRIPTION_MAX);
    updateCarouselItemField(cardId, "descriptions", newValue);
  };

  const handleApplyBulkChanges = () => {
    if (editingInBulk && chosenIds.length > 0) {
      chosenIds.forEach((id) => {
        updateCarouselMediaItem(id, {
          headlines: carouselItemStates[id]?.headlines || "",
          descriptions: carouselItemStates[id]?.descriptions || "",
          url: carouselItemStates[id]?.url || "",
        });
      });
      setShowConfirmation(true);
      toast.success("Bulk changes applied successfully");
    }
  };

  return (
    <div className={`space-y-2 ${isOpen ? "col-span-4" : "col-span-4"}`}>
      <div className="bg-gray-200 rounded-sm w-full min-h-16 pb-2  shadow-sm pr-4 py-1 mb-3 flex items-start gap-2">
        <div
          className={`w-2 ${editingInBulk ? "h-20" : "h-12 mt-1"} bg-green-900`}
        />
        <IoIosInformationCircleOutline className="text-green-800" size={39} />
        <div className="flex flex-col items-end mt-3">
          <p className="text-xs font-light text-gray-600">
            You're in{" "}
            <span className="text-green-900 font-semibold">
              {editingInBulk ? "Bulk Edit Mode." : "Single Edit Mode."}
            </span>{" "}
            {editingInBulk
              ? "All changes will be applied to all the media selected"
              : "Select an asset to edit its details, or switch to"}{" "}
            <span>
              {editingInBulk
                ? ""
                : "Bulk Edit to update multiple assets at once"}
            </span>
          </p>
          {editingInBulk && (
            <button
              disabled={
                !isAboutAdComplete ||
                !isCreativeSetupComplete ||
                !isDestinationComplete
              }
              onClick={handleApplyBulkChanges}
              className={`h-10 px-4 ${
                isAboutAdComplete &&
                isCreativeSetupComplete &&
                isDestinationComplete
                  ? "bg-teal-700"
                  : "bg-gray-300"
              } text-white rounded-full`}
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
                  <IoCheckmark
                    className={
                      isAboutAdComplete ? "text-green-600" : "text-gray-400"
                    }
                  />
                </div>
                <span className="font-semibold text-sm text-gray-800">
                  Ad Configuration
                </span>
              </div>
              <FaChevronRight
                fill="gray"
                className={classNames(
                  "w-2 h-5 transition-transform",
                  open ? "rotate-90" : ""
                )}
              />
            </Disclosure.Button>
            <Disclosure.Panel className="p-4 border-t border-gray-200">
              <div className="space-y-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <label className="text-xs font-medium text-gray-700">
                      Ad format
                    </label>
                    <IoIosInformationCircleOutline className="w-4 h-4 text-gray-600" />
                  </div>
                  <Listbox
                    value={selectedAdFormat}
                    onChange={(value) => {
                      setSelectedAdFormat(value);
                      updateFormat(value);
                      setTimeout(() => checkSectionCompletion(), 0);
                    }}
                  >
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
                                  active
                                    ? "bg-green-100 text-green-700"
                                    : "text-gray-700",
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

      <Disclosure defaultOpen={true}>
        {({ open }) => (
          <div className="bg-white rounded-lg border border-gray-200">
            <Disclosure.Button className="flex items-center justify-between w-full p-4 hover:bg-gray-50">
              <div className="flex items-center gap-3">
                <div
                  className={`w-5 h-5 rounded-full border-2 p-0.5 flex items-center justify-center ${
                    isCreativeSetupComplete
                      ? "border-green-600"
                      : "border-gray-400"
                  }`}
                >
                  <IoCheckmark
                    className={
                      isCreativeSetupComplete
                        ? "text-green-600"
                        : "text-gray-400"
                    }
                  />
                </div>
                <span className="font-semibold text-sm text-gray-800">
                  Carousel Creative Setup
                </span>
              </div>
              <FaChevronRight
                fill="gray"
                className={classNames(
                  "w-2 h-5 transition-transform",
                  open ? "rotate-90" : ""
                )}
              />
            </Disclosure.Button>
            <Disclosure.Panel className="p-4 border-t border-gray-200">
              <div className="space-y-2">
                {memoizedSelectedItem?.MediaItem.map((card, cardIndex) => {
                  const isCardComplete =
                    carouselItemStates[card.id]?.headlines.trim().length > 0 &&
                    carouselItemStates[card.id]?.descriptions.trim().length >
                      0 &&
                    carouselItemStates[card.id]?.url.trim().length > 0;
                  return (
                    <div
                      key={card.id}
                      className={classNames(
                        "border rounded-md transition-colors",
                        selectedCardId === card.id
                          ? "border-green-500 bg-green-50"
                          : "border-gray-200"
                      )}
                    >
                      <button
                        onClick={() => toggleCard(card.id)}
                        className="flex w-full justify-between items-center px-3 py-3 text-left text-sm text-gray-700 hover:bg-gray-50 relative h-16"
                      >
                        <div className="flex items-center space-x-2 mt-3">
                          <span
                            className={`px-2 py-1 text-xs font-medium ${
                              isCardComplete
                                ? "bg-teal-800 text-green-500"
                                : "bg-gray-500 text-gray-200"
                            } rounded-br-2xl absolute top-0 left-0`}
                          >
                            Card {cardIndex + 1}
                          </span>
                          {newlyAddedCards.has(card.id) && (
                            <span className="px-2 py-1 text-xs font-medium bg-blue-500 text-white rounded-md absolute top-0 right-0">
                              New
                            </span>
                          )}
                          <div className="text-gray-500 flex items-center gap-1">
                            <span>
                              <RiDraggable
                                size={20}
                                className="text-teal-800 font-bold"
                              />
                            </span>
                            <span>
                              Enter headline, description text, and URL
                            </span>
                          </div>
                        </div>
                        <ChevronRightIcon
                          className={`${
                            expandedCards.has(card.id) ? "rotate-90" : ""
                          } h-4 w-4 text-gray-400 transition-transform`}
                        />
                      </button>

                      {expandedCards.has(card.id) && (
                        <div className="p-4 space-y-6 border-t border-gray-100">
                          <div>
                            <div className="flex items-center justify-between mb-4">
                              <div className="flex items-center gap-2">
                                <label className="text-sm font-medium text-gray-700">
                                  Headline
                                </label>
                                <IoIosInformationCircleOutline className="w-5 h-5 text-gray-600" />
                              </div>
                            </div>
                            <div className="space-y-3">
                              <div className="relative">
                                <input
                                  type="text"
                                  placeholder="Enter headline"
                                  value={
                                    carouselItemStates[card.id]?.headlines || ""
                                  }
                                  onChange={(e) =>
                                    handleHeadlineChange(
                                      card.id,
                                      e.target.value
                                    )
                                  }
                                  className={classNames(
                                    "w-full px-4 py-3 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-green-600 text-sm",
                                    (
                                      carouselItemStates[card.id]?.headlines ||
                                      ""
                                    ).length >= HEADLINE_MAX
                                      ? "bg-gray-50 border-gray-400"
                                      : "border-gray-300"
                                  )}
                                />
                                <p className="text-xs text-gray-600 mt-1">
                                  {
                                    (
                                      carouselItemStates[card.id]?.headlines ||
                                      ""
                                    ).length
                                  }
                                  /{HEADLINE_MAX} characters
                                </p>
                              </div>
                            </div>
                          </div>

                          <div>
                            <div className="flex items-center justify-between mb-4">
                              <div className="flex items-center gap-2">
                                <label className="text-sm font-medium text-gray-700">
                                  Description
                                </label>
                                <IoIosInformationCircleOutline className="w-5 h-5 text-gray-600" />
                              </div>
                            </div>
                            <div className="space-y-3">
                              <div className="relative">
                                <textarea
                                  placeholder="Add description"
                                  value={
                                    carouselItemStates[card.id]?.descriptions ||
                                    ""
                                  }
                                  onChange={(e) =>
                                    handleDescriptionChange(
                                      card.id,
                                      e.target.value
                                    )
                                  }
                                  className={classNames(
                                    "w-full px-4 py-3 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-green-600 text-sm",
                                    (
                                      carouselItemStates[card.id]
                                        ?.descriptions || ""
                                    ).length >= DESCRIPTION_MAX
                                      ? "bg-gray-50 border-gray-400"
                                      : "border-gray-300"
                                  )}
                                  rows={3}
                                />
                                <p className="text-xs text-gray-600 mt-1">
                                  {
                                    (
                                      carouselItemStates[card.id]
                                        ?.descriptions || ""
                                    ).length
                                  }
                                  /{DESCRIPTION_MAX} characters
                                </p>
                              </div>
                            </div>
                          </div>

                          <div>
                            <div className="flex items-center gap-2 mb-4">
                              <label className="text-sm font-medium text-gray-700">
                                Destination URL
                              </label>
                              <IoIosInformationCircleOutline className="w-5 h-5 text-gray-600" />
                            </div>
                            <input
                              type="text"
                              value={carouselItemStates[card.id]?.url || ""}
                              onChange={(e) =>
                                handleUrlChange(card.id, e.target.value)
                              }
                              placeholder="Enter destination URL"
                              className="w-full px-4 py-3 border border-gray-300 rounded-md text-sm focus:outline-none shadow-sm focus:ring-2 focus:ring-green-600 focus:border-green-600"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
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
                    isDestinationComplete
                      ? "border-green-600"
                      : "border-gray-400"
                  }`}
                >
                  <IoCheckmark
                    className={
                      isDestinationComplete ? "text-green-600" : "text-gray-400"
                    }
                  />
                </div>
                <span className="font-semibold text-sm text-gray-800">
                  Destination
                </span>
              </div>
              <FaChevronRight
                fill="gray"
                className={classNames(
                  "w-2 h-5 transition-transform",
                  open ? "rotate-90" : ""
                )}
              />
            </Disclosure.Button>
            <Disclosure.Panel className="p-4 border-t border-gray-200">
              <div className="space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <label className="text-sm font-medium text-gray-700">
                        Primary Text
                      </label>
                      <IoIosInformationCircleOutline className="w-5 h-5 text-gray-600" />
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="relative">
                      <textarea
                        placeholder="Tell people what the ad is about"
                        value={primaryText}
                        onChange={(e) =>
                          handlePrimaryTextChange(e.target.value)
                        }
                        className={classNames(
                          "w-full px-4 py-3 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-green-600 text-sm",
                          primaryText.length >= PRIMARY_TEXT_MAX
                            ? "bg-gray-50 border-gray-400"
                            : "border-gray-300"
                        )}
                        rows={3}
                      />
                      <p className="text-xs text-gray-600 mt-1">
                        {primaryText.length}/{PRIMARY_TEXT_MAX} characters
                      </p>
                    </div>
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <label className="text-sm font-medium text-gray-700">
                      CTA
                    </label>
                    <IoIosInformationCircleOutline className="w-5 h-5 text-gray-600" />
                  </div>
                  <Listbox value={selectedCTA || ""} onChange={handleCTAChange}>
                    <div className="relative">
                      <Listbox.Button className="relative w-full cursor-default rounded-md border border-gray-300 bg-white py-3 px-3 text-left shadow-sm focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-green-600 text-sm">
                        <span className="block truncate text-gray-600">
                          {selectedCTA || "Select CTA"}
                        </span>
                        <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2">
                          <FaChevronDown className="h-4 w-4 text-gray-400" />
                        </span>
                      </Listbox.Button>
                      <Transition
                        as={Fragment}
                        enter="transition ease-out duration-100"
                        enterFrom="opacity-0 translate-y-1"
                        enterTo="opacity-100 translate-y-0"
                        leave="transition ease-in duration-100"
                        leaveFrom="opacity-100 translate-y-0"
                        leaveTo="opacity-0 translate-y-1"
                      >
                        <Listbox.Options className="absolute z-10 bottom-full mb-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
                          {ctaOptions.map((cta) => (
                            <Listbox.Option
                              key={cta}
                              className={({ active }) =>
                                classNames(
                                  active
                                    ? "bg-green-100 text-gray-800"
                                    : "text-gray-700",
                                  "relative cursor-default select-none py-2 px-4 text-sm"
                                )
                              }
                              value={cta}
                            >
                              {({ selected }) => (
                                <div className="flex items-center">
                                  <span
                                    className={classNames(
                                      selected
                                        ? "font-semibold"
                                        : "font-normal",
                                      "block truncate"
                                    )}
                                  >
                                    {cta}
                                  </span>
                                  {selected && (
                                    <IoCheckmark className="ml-2 h-4 w-4 text-green-600" />
                                  )}
                                </div>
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
    </div>
  );
};

export default CarouselLeftSideBar;
