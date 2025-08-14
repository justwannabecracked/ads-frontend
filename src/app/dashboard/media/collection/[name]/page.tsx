"use client";

import {
  useState,
  useEffect,
  useMemo,
  Fragment,
  useCallback,
  useRef,
} from "react";
import ProtectedRoute from "@/api/protected/ProtectedRoute";
import { useParams, useSearchParams } from "next/navigation";
import { Menu, Transition } from "@headlessui/react";
import { ArrowLeftIcon } from "@heroicons/react/solid";
import { FaEllipsisV } from "react-icons/fa";
import WrapperLayout from "@/components/WrapperLayout";
import NoItemComponent from "../../components/noitem_component";
import { BsPlus } from "react-icons/bs";
import Grid from "../../components/video-item";
import AssetFilters from "../../components/AssetFilters";
import { FilterItem as OriginalFilterItem } from "../../types/filter";
import { BiLoader } from "react-icons/bi";
import { useMediaCollectionsState } from "@/api/context/MediaCollectionsContext";

type FilterItem = OriginalFilterItem & {
  [key: string]: any;
};

import MoveToCollectionModal from "../components/movetoCollectionModal";
import ConfirmActionModal from "../components/confirmationModal";
import AddAssetsModal from "../components/addAssetsModal";
type MediaItem = {
  id: string;
  type: string;
  url: string;
  thumbnailURL?: string;
  dimensions: string;
  width: number;
  height: number;
  filesize: string;
  uploadDate: Date;
  createdAt: Date;
  filename: string;
  mimeType: string;
  approvalStatus?: "approved" | "pending" | "rejected";
  tags?: string[];
  sku?: string;
};

export default function MediaLibrary() {
  const { getCollection, loading } = useMediaCollectionsState();
  const { name } = useParams();
  const searchParams = useSearchParams();
  const reference = searchParams.get("ref");
  const id = searchParams.get("id");
  const hasFetchedRef = useRef(false);
  const decodedName = decodeURIComponent(name as string);
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
  const [showMoveModal, setShowMoveModal] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [selectionMode, setSelectionMode] = useState<
    "none" | "move" | "remove" | "delete"
  >("none");

  const [confirmActionType, setConfirmActionType] = useState<
    "remove" | "delete" | null
  >(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const loadMoreRef = useRef(null);
  const [selectedTab, setSelectedTab] = useState(0);
  const [isAddAssetsOpen, setIsAddAssetsOpen] = useState(false);
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([]);
  const [filters, setFilters] = useState<FilterItem>({
    approvalStatus: "",
    displayName: "",
    tag: "",
    sku: "",
    dimensions: "",
    uploadDate: "",
    displayNameFilterType: "",
    tagFilterType: "",
  });

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 KB";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };
  const stableFilters = useMemo(() => filters, [filters]);

  const getMediaFromCollection = async (pageToLoad = 1) => {
    try {
      if (!reference) {
        console.warn("No reference provided, skipping collection fetch.");
        setMediaItems([]);
        return;
      }

      const collections = await getCollection({
        collectionRef: reference,
        collectionRefOperator: "IN",
      });

      if (!collections || collections.length === 0) {
        setMediaItems([]);
        return;
      }

      // Flatten media items from collections
      const allMedia = collections.flatMap((col: any) => col || []);

      // Apply client-side filters
      const filtered = allMedia.filter((item: any) => {
        if (filters.displayName && filters.displayNameFilterType) {
          const filename = item.filename?.toLowerCase() || "";
          const query = filters.displayName.toLowerCase();
          if (
            filters.displayNameFilterType === "equalsTo" &&
            filename !== query
          )
            return false;
          if (
            filters.displayNameFilterType === "contains" &&
            !filename.includes(query)
          )
            return false;
        }

        if (filters.tag && filters.tagFilterType) {
          const tags = item.tags || [];
          if (filters.tagFilterType === "any" && !tags.includes(filters.tag))
            return false;
          if (
            filters.tagFilterType === "all" &&
            !tags.every((t: string) => t === filters.tag)
          )
            return false;
        }

        if (filters.sku && item.sku !== filters.sku) return false;

        if (
          filters.approvalStatus &&
          item.approvalStatus !== filters.approvalStatus
        )
          return false;

        if (filters.dimensions) {
          const [w, h] = filters.dimensions.split("x").map(Number);
          if (item.width !== w || item.height !== h) return false;
        }

        if (filters.uploadDate) {
          const uploadDate = new Date(item.createdAt)
            .toISOString()
            .split("T")[0];
          const filterDate = new Date(filters.uploadDate)
            .toISOString()
            .split("T")[0];
          if (uploadDate !== filterDate) return false;
        }

        // Optional: client-side platform/metrics filter (if present in item)
        if (
          filters.adPlatforms?.length &&
          !filters.adPlatforms.some((p: string) =>
            item.adPlatforms?.includes(p)
          )
        )
          return false;
        if (
          filters.performanceMetrics?.length &&
          !filters.performanceMetrics.some((m: string) =>
            item.performanceMetrics?.includes(m)
          )
        )
          return false;

        return true;
      });

      // Map to your display-ready shape
      const mappedItems: MediaItem[] = filtered.map((item: any) => ({
        id: item.id,
        type: item.mimeType?.startsWith("image/")
          ? "image"
          : item.mimeType?.startsWith("video/")
          ? "video"
          : "other",
        url: item.url,
        thumbnailURL: item.thumbnailURL,
        dimensions: `${item.width}x${item.height}`,
        width: item.width,
        height: item.height,
        filesize: formatFileSize(item.filesize),
        uploadDate: new Date(item.createdAt),
        createdAt: new Date(item.createdAt),
        filename: item.filename,
        mimeType: item.mimeType,
        approvalStatus: item.approvalStatus,
        tags: item.tags,
        sku: item.sku,
      }));

      // Tab-based filtering
      let finalItems = mappedItems;
      if (selectedTab === 1) {
        finalItems = finalItems.filter((item) => item.type === "image");
      } else if (selectedTab === 2) {
        finalItems = finalItems.filter((item) => item.type === "video");
      }

      const allItems =
        pageToLoad === 1 ? mappedItems : [...mediaItems, ...mappedItems];

      const deduplicated = Array.from(
        new Map(allItems.map((item) => [item.id, item])).values()
      );

      setMediaItems(deduplicated);
      setPage(pageToLoad);
      setTotalPages(collections.length);
      setHasMore(pageToLoad < totalPages);
    } catch (err) {
      console.log("Failed to fetch collections or media:", err);
      setMediaItems([]);
    }
  };

  useEffect(() => {
    if (hasFetchedRef.current) return;
    hasFetchedRef.current = true;

    getMediaFromCollection();
  }, [getCollection, reference, selectedTab, stableFilters]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loading) {
          getMediaFromCollection(page + 1);
        }
      },
      { threshold: 1.0, rootMargin: "200px" }
    );

    if (loadMoreRef.current) {
      observer.observe(loadMoreRef.current);
    }

    return () => {
      if (loadMoreRef.current) {
        observer.unobserve(loadMoreRef.current);
      }
    };
  }, [hasMore, page, loading]);

  useEffect(() => {
    setPage(1);
    setMediaItems([]);
    setHasMore(true);
  }, [filters, selectedTab, reference]);

  const [customDateRange, setCustomDateRange] = useState<{
    from: Date | null;
    to: Date | null;
  }>({
    from: null,
    to: null,
  });

  const filteredItems = useMemo(() => {
    return mediaItems.filter((item) => {
      if (
        selectedTab === 1 &&
        !["image/png", "image/jpeg", "image/webp"].includes(item.mimeType)
      )
        return false;

      if (selectedTab === 2 && !["video", "video/mp4"].includes(item.mimeType))
        return false;

      if (selectedTab === 3 && !item.tags?.includes("collection")) return false;

      return true;
    });
  }, [mediaItems, selectedTab]);

  const handleItemDeleted = (id: string) => {
    setMediaItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handlePopoverFilterChange = (
    section: string,
    option: string,
    checked: boolean
  ) => {
    setFilters((prev) => {
      const newFilters = { ...prev };

      const toggleArray = (field: string, value: string) => {
        const current = new Set(prev[field] || []);
        if (checked) {
          current.add(value);
        } else {
          current.delete(value);
        }
        newFilters[field] = Array.from(current);
      };

      switch (section) {
        case "Campaign Name":
          newFilters.displayName = checked ? option : "";
          newFilters.displayNameFilterType = "equalsTo";
          break;
        case "Ad Platform":
          toggleArray("adPlatforms", option);
          break;
        case "Performance Metrics":
          toggleArray("performanceMetrics", option);
          break;
        case "Upload Date":
          newFilters.uploadDate = option;
          break;
        case "Usage Status":
          newFilters.approvalStatus = checked ? option.toLowerCase() : "";
          break;
        case "Tag":
          newFilters.tag = checked ? option : "";
          newFilters.tagFilterType = "any";
          break;
        case "SKU":
          newFilters.sku = checked ? option : "";
          break;
        case "Dimensions":
          newFilters.dimensions = checked ? option : "";
          break;
      }

      return newFilters;
    });
  };

  const toggleSelection = (id: string) => {
    setSelectedItems((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const activateMoveMode = () => {
    setSelectionMode("move");
    setSelectedItems(new Set());
  };

  const activateRemoveMode = () => {
    setSelectionMode("remove");
    setSelectedItems(new Set());
  };

  const activateDeleteMode = () => {
    setSelectionMode("delete");
    setSelectedItems(new Set(mediaItems.map((item) => item.id))); // select all
  };

  const cancelAction = () => {
    setSelectionMode("none");
    setSelectedItems(new Set());
  };

  return (
    <ProtectedRoute>
      <WrapperLayout>
        <div className="bg-white min-h-screen rounded-3xl -z-10">
          <div className="max-w-9xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <h1 className="lg:text-2xl md:text-xl text-lg font-medium text-gray-900 mb-6">
              Media Library
            </h1>

            <div className="p-6 my-2">
              <div className="flex justify-between items-center my-2">
                <div>
                  <h1 className="text-2xl font-semibold mb-4 text-green-700">
                    <span>
                      <ArrowLeftIcon
                        className="inline-block h-6 w-6 mr-2 text-teal-600 cursor-pointer"
                        onClick={() => window.history.back()}
                      />
                      <span className="text-gray-500 px-6">{decodedName}</span>
                    </span>
                  </h1>
                </div>
                <div>
                  <div className="flex space-x-2">
                    <Menu as="div" className="relative inline-block text-left">
                      <Menu.Button as="div">
                        <button className="inline-flex justify-center w-full p-3 text-sm font-medium text-gray-700 bg-white border border-green-700 rounded-full shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-800 ">
                          <FaEllipsisV
                            className="text-center h-5 w-5"
                            aria-hidden="true"
                          />
                        </button>
                      </Menu.Button>
                      <Transition
                        as={Fragment}
                        enter="transition ease-out duration-100"
                        enterFrom="transform opacity-0 scale-95"
                        enterTo="transform opacity-100 scale-100"
                        leave="transition ease-in duration-75"
                        leaveFrom="transform opacity-100 scale-100"
                        leaveTo="transform opacity-0 scale-95"
                      >
                        <Menu.Items className="absolute right-0 w-64 mt-2 origin-top-right bg-white divide-y divide-gray-100 rounded-md shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none z-10">
                          <div className="px-1 py-1">
                            <Menu.Item>
                              {({ active }) => (
                                <button
                                  onClick={activateMoveMode}
                                  className={`${
                                    active
                                      ? "bg-gray-100 text-gray-900"
                                      : "text-gray-700"
                                  } group flex rounded-md justify-start items-start w-full px-2 py-2 text-sm`}
                                >
                                  Move Assets
                                </button>
                              )}
                            </Menu.Item>
                            <Menu.Item>
                              {({ active }) => (
                                <button
                                  onClick={activateRemoveMode}
                                  className={`${
                                    active
                                      ? "bg-gray-100 text-gray-900"
                                      : "text-gray-700"
                                  } group flex rounded-md justify-start  items-start w-full px-2 py-2 text-sm`}
                                >
                                  Remove Assets from Collection
                                </button>
                              )}
                            </Menu.Item>
                            <Menu.Item>
                              {({ active }) => (
                                <button
                                  onClick={activateDeleteMode}
                                  className={`${
                                    active
                                      ? "bg-gray-100 text-red-600"
                                      : "text-red-700"
                                  } group flex rounded-md justify-start  items-start w-full px-2 py-3 text-sm`}
                                >
                                  Delete Assets
                                </button>
                              )}
                            </Menu.Item>
                          </div>
                        </Menu.Items>
                      </Transition>
                    </Menu>

                    {selectionMode !== "none" ? (
                      <>
                        <button
                          onClick={cancelAction}
                          className="px-4 py-3 rounded-full bg-gray-100 text-gray-700 font-medium"
                        >
                          Cancel
                        </button>
                        <button
                          disabled={selectedItems.size === 0}
                          onClick={() => {
                            if (selectionMode === "move") {
                              setShowMoveModal(true);
                            } else if (
                              selectionMode === "remove" ||
                              selectionMode === "delete"
                            ) {
                              setConfirmActionType(selectionMode);
                              setShowConfirmModal(true);
                            }
                          }}
                          className={`px-4 py-3 rounded-full text-white ${
                            selectedItems.size === 0
                              ? "bg-gray-300 cursor-not-allowed"
                              : "bg-teal-700 hover:bg-teal-800"
                          }`}
                        >
                          {selectionMode === "move" &&
                            `Move (${selectedItems.size}) Assets`}
                          {selectionMode === "remove" &&
                            `Remove (${selectedItems.size}) Assets`}
                          {selectionMode === "delete" &&
                            `Delete (${selectedItems.size}) Assets`}
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => setIsAddAssetsOpen(true)}
                        type="button"
                        className="inline-flex items-center px-4 py-3 border border-transparent text-sm font-medium rounded-full shadow-sm text-white primary-800 hover:bg-teal-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 gap-3"
                      >
                        <BsPlus size={20} />
                        Add Assets
                      </button>
                    )}
                  </div>
                </div>
              </div>
              <AssetFilters
                filters={filters}
                setFilters={setFilters}
                customDateRange={customDateRange}
                setCustomDateRange={setCustomDateRange}
                onPopoverFilterChange={handlePopoverFilterChange}
              />
              {filteredItems.length > 0 ? (
                <Grid
                  items={filteredItems}
                  selectionMode={selectionMode}
                  selectedItems={selectedItems}
                  toggleSelection={toggleSelection}
                />
              ) : (
                <NoItemComponent />
              )}
            </div>

            <div ref={loadMoreRef} className="h-10" />

            {loading && hasMore && (
              <div className="flex justify-center items-center py-6">
                <BiLoader className="animate-spin h-6 w-6 text-gray-500" />
                <span className="text-gray-500 ml-2">Loading more...</span>
              </div>
            )}
          </div>
          <AddAssetsModal
            isOpen={isAddAssetsOpen}
            collectionId={id as string}
            onClose={() => setIsAddAssetsOpen(false)}
            onSuccess={() => {
              getMediaFromCollection();
            }}
          />
          <MoveToCollectionModal
            isOpen={showMoveModal}
            onClose={() => setShowMoveModal(false)}
            onMove={(collectionId) => {
              setSelectionMode("none");
              setSelectedItems(new Set());
            }}
            onSuccess={() => {
              getMediaFromCollection();
            }}
            mediaIds={Array.from(selectedItems)}
          />
          <ConfirmActionModal
            isOpen={showConfirmModal}
            onClose={() => setShowConfirmModal(false)}
            onSuccess={() => {
              setMediaItems((prev) =>
                prev.filter((item) => !selectedItems.has(item.id))
              );
              setSelectedItems(new Set());
              setSelectionMode("none");
            }}
            mediaIds={Array.from(selectedItems)}
            collectionId={id as string}
            actionType={confirmActionType!}
            title={
              confirmActionType === "delete"
                ? "Delete selected assets"
                : "Remove selected asset from this collection"
            }
            message="Are you sure you want to proceed? This action will permanently affect all selected assets in this collection."
            confirmText={confirmActionType === "delete" ? "Delete" : "Remove"}
          />
        </div>
      </WrapperLayout>
    </ProtectedRoute>
  );
}
