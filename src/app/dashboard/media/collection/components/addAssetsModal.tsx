"use client";

import { useState, Fragment, useMemo, useEffect } from "react";
import { Dialog, Tab, Transition } from "@headlessui/react";
import { CheckIcon } from "@heroicons/react/solid";
import { HiOutlineSearch } from "react-icons/hi";
import { useMediaCollectionsState } from "@/api/context/MediaCollectionsContext";
import { useSearchParams } from "next/navigation";

const tabs = ["All assets", "Images", "Videos"];

export default function AddAssetsModal({
  isOpen,
  onClose,
  collectionId,
  onSuccess,
}: {
  isOpen: boolean;
  onClose: () => void;
  collectionId: string;
  onSuccess?: () => void;
}) {
  const searchParams = useSearchParams();
  const { addToCollections, getMediaNotInCollection } =
    useMediaCollectionsState();
  const [selectedTab, setSelectedTab] = useState(0);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const id: string = searchParams.get("id") ?? "";
  const [assets, setAssets] = useState<any[]>([]);

  useEffect(() => {
    if (!isOpen) return;

    const fetchAssets = async () => {
      try {
        const response = await getMediaNotInCollection({});
        setAssets(response || []);
      } catch (err) {
        console.log("Failed to load media", err);
      }
    };

    fetchAssets();
  }, [isOpen]);

  const filteredAssets = useMemo(() => {
    return assets.filter((asset) => {
      const matchesSearch = asset.filename
        .toLowerCase()
        .includes(search.toLowerCase());
      const type = asset.mimeType.startsWith("image")
        ? "images"
        : asset.mimeType.startsWith("video")
        ? "videos"
        : "other";
      const matchesTab =
        selectedTab === 0 || type === tabs[selectedTab].toLowerCase();
      return matchesSearch && matchesTab;
    });
  }, [search, selectedTab, assets]);

  function shortenName(name: string): string {
    if (name.length <= 10) return name;
    return `${name.slice(0, 5)}...${name.slice(-5)}`;
  }

  const toggleSelection = (id: string) => {
    setSelected((prev) => {
      const updated = new Set(prev);
      if (updated.has(id)) updated.delete(id);
      else updated.add(id);
      return updated;
    });
  };

  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <div className="fixed inset-0 bg-black bg-opacity-25" />
        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4">
            <Dialog.Panel className="w-full max-w-5xl rounded-2xl bg-white p-6 shadow-xl">
              <Dialog.Title className="text-lg font-semibold mb-4">
                Add to Collection
              </Dialog.Title>

              <div className="flex justify-between items-center ">
                {/* Tabs */}
                <div className="flex bg-gray-100 rounded-full w-fit relative">
                  <div>
                    <Tab.Group
                      selectedIndex={selectedTab}
                      onChange={setSelectedTab}
                      className="flex bg-gray-100 w-full h-14 ml-1 mr-4 rounded-full justify-center items-center"
                    >
                      <Tab.List className="flex space-x-4 border-b">
                        {tabs.map((tab, idx) => (
                          <Tab
                            key={tab}
                            className={`
                            px-4 py-2 text-sm rounded-full border-none 
                            focus:outline-none focus:ring-0 active:border-none
                            ${
                              selected
                                ? "bg-white shadow-lg text-green-700"
                                : "text-gray-500 hover:text-gray-700"
                            }
                          `}
                          >
                            {tab}
                          </Tab>
                        ))}
                      </Tab.List>
                    </Tab.Group>
                  </div>
                </div>

                {/* Search */}
                <div className="relative">
                  <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search assets"
                    className="w-full pl-10 pr-4 py-2 border rounded-md"
                  />
                </div>
              </div>

              {/* Asset Grid */}
              <div className="grid grid-cols-5 gap-4 bg-gray-100 my-8 pt-4 pb-12 px-4 rounded-lg">
                {filteredAssets.map((asset) => {
                  const isSelected = selected.has(asset.id);
                  return (
                    <div
                      key={asset.id}
                      onClick={() => toggleSelection(asset.id)}
                      className={`border rounded-lg p-2 cursor-pointer relative group h-52 my-4 ${
                        isSelected ? "bg-gray-50 outline-none" : "bg-white"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        readOnly
                        className="absolute top-2 left-2 w-5 h-5 rounded text-green-600 accent-green-600"
                      />
                      {isSelected && (
                        <CheckIcon className="absolute top-2 left-2 w-5 h-5 text-green-600 bg-white rounded" />
                      )}
                      <img
                        src={asset.url}
                        alt={asset.filename}
                        className="rounded mb-2 w-full h-48 object-cover"
                      />
                      <div className="text-sm font-medium truncate">
                        {shortenName(asset.filename)}
                      </div>
                      <div className="text-xs text-gray-500">
                        {asset.filesize}KB •{" "}
                        {new Date(asset.createdAt).toLocaleTimeString()}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Footer */}
              <div className="flex justify-between items-center mt-6">
                <div className="text-sm text-gray-500">
                  {selected.size} asset{selected.size !== 1 && "s"} selected
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={onClose}
                    className="px-4 py-2 rounded-full bg-gray-100 text-gray-700 hover:bg-gray-200"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={async () => {
                      const mediaIds = Array.from(selected);
                      await addToCollections(id, mediaIds);
                      setSelected(new Set());
                      onClose();
                      onSuccess?.();
                    }}
                    disabled={selected.size === 0}
                    className={`px-4 py-2 rounded-full text-white ${
                      selected.size === 0
                        ? "bg-gray-300 cursor-not-allowed"
                        : "bg-green-700 hover:bg-green-800"
                    }`}
                  >
                    Add to Collection
                  </button>
                </div>
              </div>
            </Dialog.Panel>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
}
