"use client";
import { useState, useRef, useEffect, useMemo, useCallback } from "react";
import { Tab } from "@headlessui/react";
import ProtectedRoute from "@/api/protected/ProtectedRoute";
import WrapperLayout from "@/components/WrapperLayout";
import AssetActions from "./components/asset_action";
import NoItemComponent from "./components/noitem_component";
import { useMediaLibraryState } from "@/api/context/MediaLibraryContext";
import Collection from "./collection/Collection";
import { BsPlus } from "react-icons/bs";
import Grid from "./components/video-item";
import AssetFilters from "./components/AssetFilters";
import { FilterItem } from "./types/filter";
import { BiLoader } from "react-icons/bi";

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
  const { getMedia, loading } = useMediaLibraryState();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [selectedTab, setSelectedTab] = useState(0);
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
    adPlatforms: [],
    performanceMetrics: [],
    displayNames: [],
  });

  const [customDateRange, setCustomDateRange] = useState<{
    from: Date | null;
    to: Date | null;
  }>({
    from: null,
    to: null,
  });

  // Format file size for display
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 KB";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  // Memoize filters and customDateRange to avoid re-triggering useCallback
  const memoizedFilters = useMemo(() => filters, [JSON.stringify(filters)]);
  const memoizedDateRange = useMemo(
    () => ({
      from: customDateRange.from?.toISOString(),
      to: customDateRange.to?.toISOString(),
    }),
    [customDateRange.from?.toISOString(), customDateRange.to?.toISOString()]
  );

  const getMediaFunc = useCallback(
    async (pageToLoad = 1) => {
      try {
        const filterParams: Record<string, any> = {
          page: pageToLoad,
          size: 30,
        };

        if (memoizedFilters.displayNames?.length)
          filterParams.filenames = memoizedFilters.displayNames;

        if (memoizedFilters.displayNameFilterType)
          filterParams.filenameOperator = memoizedFilters.displayNameFilterType;

        if (memoizedFilters.tag) filterParams.tags = memoizedFilters.tag;

        if (memoizedFilters.tagFilterType)
          filterParams.tagsOperator = memoizedFilters.tagFilterType;

        if (memoizedFilters.sku) filterParams.sku = memoizedFilters.sku;

        if (memoizedFilters.approvalStatus)
          filterParams.approvalStatus = memoizedFilters.approvalStatus;

        if (memoizedFilters.dimensions) {
          const [width, height] = memoizedFilters.dimensions
            .split("x")
            .map(Number);
          filterParams.width = width;
          filterParams.height = height;
        }

        if (memoizedFilters.uploadDate)
          filterParams.createdAt = new Date(memoizedFilters.uploadDate);

        if (memoizedDateRange.from)
          filterParams.fromDate = memoizedDateRange.from;

        if (memoizedDateRange.to) filterParams.toDate = memoizedDateRange.to;

        if (memoizedFilters.adPlatforms?.length)
          filterParams.adPlatforms = memoizedFilters.adPlatforms;

        if (memoizedFilters.performanceMetrics?.length)
          filterParams.performanceMetrics = memoizedFilters.performanceMetrics;

        const response = (await getMedia(filterParams)) as unknown as {
          docs: any[];
          page: number;
          totalPages: number;
        };
        const docs = response?.docs || [];
        const currentPage = response?.page || 1;
        const totalPages = response?.totalPages || 1;

        const mappedItems: MediaItem[] = docs.map((item: any) => ({
          id: item.id,
          type: item.mimeType.startsWith("image/")
            ? "image"
            : item.mimeType.startsWith("video/")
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

        let filteredItems = mappedItems;

        if (selectedTab === 1)
          filteredItems = mappedItems.filter((item) => item.type === "image");
        else if (selectedTab === 2)
          filteredItems = mappedItems.filter((item) => item.type === "video");

        const allItems =
          pageToLoad === 1 ? mappedItems : [...mediaItems, ...mappedItems];

        const deduplicated = Array.from(
          new Map(allItems.map((item) => [item.id, item])).values()
        );

        setMediaItems(deduplicated);
        setPage(currentPage);
        setTotalPages(totalPages);
        setHasMore(currentPage < totalPages);
      } catch (error) {
        console.log("Failed to fetch media:", error);
        if (pageToLoad === 1) setMediaItems([]);
        setHasMore(false);
      }
    },
    [selectedTab, memoizedFilters, memoizedDateRange, getMedia]
  );

  // Optional dev safeguard: prevent double calls in dev/StrictMode
  const loadMoreRef = useRef(null);
  const hasFetchedRef = useRef(false);

  useEffect(() => {
    if (!hasFetchedRef.current) {
      hasFetchedRef.current = true;
      getMediaFunc();
    }
  }, [getMediaFunc]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loading) {
          getMediaFunc(page + 1);
        }
      },
      { threshold: 1.0 }
    );

    if (loadMoreRef.current) {
      observer.observe(loadMoreRef.current);
    }

    return () => {
      if (loadMoreRef.current) {
        observer.unobserve(loadMoreRef.current);
      }
    };
  }, [hasMore, page, loading, getMediaFunc]);

  useEffect(() => {
    setPage(1);
    setMediaItems([]);
    setHasMore(true);
  }, [memoizedFilters, memoizedDateRange, selectedTab]);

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

  const handleCreateCollection = () => {
    setIsCreateOpen(true);
  };

  const handlePopoverFilterChange = (
    section: string,
    option: string,
    checked: boolean
  ) => {
    setFilters((prev) => {
      const newFilters = { ...prev };

      switch (section) {
        case "Campaign Name": {
          const current = Array.isArray(prev.displayNames)
            ? [...prev.displayNames]
            : [];
          if (checked) {
            if (!current.includes(option)) current.push(option);
          } else {
            const index = current.indexOf(option);
            if (index > -1) current.splice(index, 1);
          }
          newFilters.displayNames = current;
          newFilters.displayNameFilterType = "equalsTo";
          break;
        }

        case "Ad Platform": {
          const current = Array.isArray(prev.adPlatforms)
            ? [...prev.adPlatforms]
            : [];
          if (checked) {
            if (!current.includes(option)) current.push(option);
          } else {
            const index = current.indexOf(option);
            if (index > -1) current.splice(index, 1);
          }
          newFilters.adPlatforms = current;
          break;
        }

        case "Performance Metrics": {
          const current = Array.isArray(prev.performanceMetrics)
            ? [...prev.performanceMetrics]
            : [];
          if (checked) {
            if (!current.includes(option)) current.push(option);
          } else {
            const index = current.indexOf(option);
            if (index > -1) current.splice(index, 1);
          }
          newFilters.performanceMetrics = current;
          break;
        }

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

  const isFirstLoad = page === 1 && loading;

  return (
    <ProtectedRoute>
      <WrapperLayout>
        <div className="bg-white min-h-screen rounded-3xl -z-10">
          <div className="max-w-9xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <h1 className="lg:text-2xl md:text-xl text-lg font-medium text-gray-900 mb-6">
              Media Library
            </h1>

            <Tab.Group onChange={setSelectedTab}>
              <div className="flex justify-between lg:items-center flex-col lg:flex-row mb-6 gap-y-5">
                <Tab.List className="flex py-1 px-1 space-x-1 bg-gray-100 rounded-full w-fit">
                  <Tab as="div">
                    {({ selected }) => (
                      <button
                        className={`
                          px-4 py-2 text-sm rounded-full border-none min-w-24 
                          focus:outline-none focus:ring-0 active:border-none
                          ${
                            selected
                              ? "bg-white shadow-lg text-green-700 font-bold"
                              : "text-gray-500 hover:text-gray-700"
                          }
                        `}
                      >
                        All
                      </button>
                    )}
                  </Tab>
                  <Tab as="div">
                    {({ selected }) => (
                      <button
                        className={`
                          px-4 py-2 text-sm rounded-full border-none min-w-24 
                          focus:outline-none focus:ring-0 active:border-none
                          ${
                            selected
                              ? "bg-white shadow-lg text-green-700 font-bold"
                              : "text-gray-500 hover:text-gray-700"
                          }
                        `}
                      >
                        Images
                      </button>
                    )}
                  </Tab>
                  <Tab as="div">
                    {({ selected }) => (
                      <button
                        className={`
                          px-4 py-2 text-sm rounded-full border-none min-w-24 
                          focus:outline-none focus:ring-0 active:border-none
                          ${
                            selected
                              ? "bg-white shadow-lg text-green-700 font-bold"
                              : "text-gray-500 hover:text-gray-700"
                          }
                        `}
                      >
                        Videos
                      </button>
                    )}
                  </Tab>
                  <Tab as="div">
                    {({ selected }) => (
                      <button
                        className={`
                          px-4 py-2 text-sm rounded-full border-none min-w-24 
                          focus:outline-none focus:ring-0 active:border-none
                          ${
                            selected
                              ? "bg-white shadow-lg text-green-700 font-bold"
                              : "text-gray-500 hover:text-gray-700"
                          }
                        `}
                      >
                        Collections
                      </button>
                    )}
                  </Tab>
                </Tab.List>
                {selectedTab === 3 ? (
                  <button
                    onClick={() => handleCreateCollection()}
                    type="button"
                    className="inline-flex items-center px-4 py-3 border border-transparent text-sm font-medium rounded-full shadow-sm text-white primary-800 hover:bg-teal-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 gap-3 w-fit"
                  >
                    <BsPlus size={20} />
                    Create Collection
                  </button>
                ) : (
                  <AssetActions refreshMedia={getMediaFunc} />
                )}
              </div>

              {selectedTab !== 3 && (
                <AssetFilters
                  filters={filters}
                  setFilters={setFilters}
                  customDateRange={customDateRange}
                  setCustomDateRange={setCustomDateRange}
                  onPopoverFilterChange={handlePopoverFilterChange}
                />
              )}

              {selectedTab === 3 ? (
                <Collection
                  isCreateOpen={isCreateOpen}
                  setIsCreateOpen={setIsCreateOpen}
                />
              ) : filteredItems.length === 0 ? (
                <NoItemComponent />
              ) : (
                <Tab.Panels>
                  <Tab.Panel>
                    {filteredItems.length === 0 ? (
                      <NoItemComponent />
                    ) : (
                      <Grid
                        items={filteredItems}
                        isLoading={loading}
                        onDeleted={handleItemDeleted}
                      />
                    )}
                  </Tab.Panel>

                  <Tab.Panel>
                    {filteredItems.length === 0 ? (
                      <NoItemComponent />
                    ) : (
                      <Grid
                        onDeleted={handleItemDeleted}
                        items={filteredItems.filter((item) =>
                          ["image/png", "image/jpeg", "image/webp"].includes(
                            item.mimeType
                          )
                        )}
                        isLoading={loading}
                      />
                    )}
                  </Tab.Panel>

                  <Tab.Panel>
                    {filteredItems.length === 0 ? (
                      <NoItemComponent />
                    ) : (
                      <Grid
                        items={filteredItems.filter((item) =>
                          ["video", "video/mp4"].includes(item.mimeType)
                        )}
                        isLoading={loading}
                        onDeleted={handleItemDeleted}
                      />
                    )}
                  </Tab.Panel>

                  <Tab.Panel>
                    {filteredItems.length === 0 ? (
                      <NoItemComponent />
                    ) : (
                      <Grid
                        items={filteredItems.filter((item) =>
                          item.tags?.includes("collection")
                        )}
                        isLoading={loading}
                        onDeleted={handleItemDeleted}
                      />
                    )}
                  </Tab.Panel>
                </Tab.Panels>
              )}
            </Tab.Group>

            <div ref={loadMoreRef} />
            {!isFirstLoad && loading && hasMore && (
              <>
                <div className="flex justify-center items-center py-6">
                  <BiLoader className="animate-spin h-6 w-6 text-gray-500" />
                  <span className="text-gray-500 ml-2">Loading more...</span>
                </div>
              </>
            )}
          </div>
        </div>
      </WrapperLayout>
    </ProtectedRoute>
  );
}
