"use client";
import axios from "axios";
import { useState, Fragment, useRef } from "react";
import ReactPlayer from "react-player";
import noMedia from "../../../../../public/images/nomedia.png";
import { PlayIcon, ExclamationIcon, CheckIcon } from "@heroicons/react/solid";
import { Menu, Transition, Dialog } from "@headlessui/react";
import { useRouter } from "next/navigation";
import { useMediaLibraryState } from "@/api/context/MediaLibraryContext";
import toast from "react-hot-toast";
const SkeletonCard = () => (
  <div className="animate-pulse bg-gray-200 h-[220px] w-full rounded-xl" />
);

const Grid = ({
  items,
  isLoading = false,
  onDeleted,
  selectionMode = "none",
  selectedItems = new Set(),
  toggleSelection = () => {},
}: {
  items: any[];
  isLoading?: boolean;
  onDeleted?: (id: string) => void;
  selectionMode?: "none" | "move" | "remove" | "delete";
  selectedItems?: Set<string>;
  toggleSelection?: (id: string) => void;
}) => {
  const { deleteMedia } = useMediaLibraryState();
  const router = useRouter();
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedDeleteId, setSelectedDeleteId] = useState<string | null>(null);
  const cancelButtonRef = useRef(null);

  function shortenName(name: string): string {
    if (name.length <= 10) return name;
    return `${name.slice(0, 5)}...${name.slice(-5)}`;
  }

  const isYouTubeUrl = (url: string) => /youtu\.?be/.test(url);

  const handleViewDetails = (id: string) => {
    setTimeout(() => {
      router.push(`/dashboard/media/${id}`);
    }, 0);
  };

  const openDeleteModal = (id: string) => {
    setSelectedDeleteId(id);
    setIsDeleteOpen(true);
  };

  const confirmDelete = () => {
    if (selectedDeleteId) {
      console.log("Deleting item:", selectedDeleteId);
      deleteMedia(selectedDeleteId);
      setIsDeleteOpen(false);
      setSelectedDeleteId(null);

      if (onDeleted) {
        onDeleted(selectedDeleteId);
      }
    }
  };

  const cancelDelete = () => {
    setIsDeleteOpen(false);
    setSelectedDeleteId(null);
  };

  const handleDownload = async (item: any) => {
    // axios.defaults.baseURL = process.env.NEXT_PUBLIC_BACKEND_URL;

    const secret_key = sessionStorage.getItem("secret_key");
    const public_key = sessionStorage.getItem("public_key");

    if (!secret_key || !public_key) {
      toast.error("Please select a company to view users");
    }

    try {
      const response = await axios.get(item.url);

      const contentDisposition = response.headers["content-disposition"];
      const fileNameMatch = contentDisposition?.match(/filename="(.+)"/);
      const fileName = fileNameMatch
        ? fileNameMatch[1]
        : item.filename || "downloadedFile";

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", fileName);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success("File downloaded successfully!");
    } catch (error) {
      console.log("Error downloading file:", error);
      toast.error("Failed to download file. Please try again.");
    }
  };

  return (
    <>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-y-4 xl:gap-x-6">
        {isLoading
          ? Array.from({ length: items.length }).map((_, i) => (
              <SkeletonCard key={i} />
            ))
          : items.map((item) => {
              const isPlaying = playingId === item.id;
              const isVideo = item.mimeType?.startsWith("video");
              const isImage = item.mimeType?.startsWith("image");

              return (
                <div
                  key={`${item.id}-${item.thumbnailURL}-${item.width}x${item.height}-${item.filesize}-${item.mimeType}`}
                  className="relative group rounded-lg shadow h-[220px] pt-2 overflow-visible"
                >
                  <div className="relative aspect-square bg-gray-100 w-[94%] mx-auto h-[75%] rounded-xl">
                    {selectionMode !== "none" && (
                      <input
                        type="checkbox"
                        checked={selectedItems.has(item.id)}
                        onChange={() => toggleSelection(item.id)}
                        readOnly
                        className="absolute top-2 left-2 z-10 w-4 h-4 text-green-600 accent-green-600 bg-gray-800 rounded outline-none  cursor-pointer"
                      />
                    )}{" "}
                    {isPlaying ? (
                      isYouTubeUrl(item.url) ? (
                        <ReactPlayer
                          url={item.url}
                          playing
                          controls
                          width="100%"
                          height="100%"
                        />
                      ) : (
                        <video
                          src={item.url}
                          controls
                          autoPlay
                          className="w-full h-full object-cover rounded-md"
                        />
                      )
                    ) : isImage ? (
                      <img
                        src={item.url}
                        alt={item.filename}
                        loading="lazy"
                        className="w-full h-full object-cover rounded-xl"
                      />
                    ) : (
                      <img
                        src={item.url}
                        alt={item.filename}
                        loading="lazy"
                        className="w-full h-full object-cover rounded-xl"
                      />
                    )}
                    {isVideo && !isPlaying && (
                      <div
                        className="absolute inset-0 flex items-center justify-center cursor-pointer"
                        onClick={() => setPlayingId(item.id)}
                      >
                        <div className="bg-white bg-opacity-70 rounded-full p-2">
                          <PlayIcon className="h-6 w-6 text-gray-800" />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="mt-1 flex justify-between items-center p-1">
                    <div>
                      <div className="text-sm font-semibold text-gray-800">
                        {shortenName(item.filename)}
                      </div>
                      <div className="text-xs text-gray-500">
                        {item.width + "x" + item.height} • {item.filesize}kb
                      </div>
                    </div>
                    <Menu as="div" className="relative inline-block text-left">
                      <Menu.Button className="inline-flex justify-center p-1 text-gray-400 hover:text-gray-500">
                        <svg
                          className="h-5 w-5"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                        </svg>
                      </Menu.Button>
                      <Transition
                        as="div"
                        enter="transition ease-out duration-100"
                        enterFrom="transform opacity-0 scale-95"
                        enterTo="transform opacity-100 scale-100"
                        leave="transition ease-in duration-75"
                        leaveFrom="transform opacity-100 scale-100"
                        leaveTo="transform opacity-0 scale-95"
                      >
                        <Menu.Items className="absolute right-0 w-48 mt-2 origin-top-right bg-white divide-y ... shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none z-50">
                          <div className="px-1 py-1">
                            <Menu.Item>
                              {({ active }) => (
                                <button
                                  onClick={() => handleViewDetails(item.id)}
                                  className={`${
                                    active
                                      ? "bg-gray-100 text-gray-900"
                                      : "text-gray-700"
                                  } group flex rounded-md items-center w-full px-2 py-2 text-sm`}
                                >
                                  View details
                                </button>
                              )}
                            </Menu.Item>
                            <Menu.Item>
                              {({ active }) => (
                                <button
                                  onClick={(e) => {
                                    e.preventDefault();
                                    handleDownload(item);
                                  }}
                                  className={`${
                                    active
                                      ? "bg-gray-100 text-gray-900"
                                      : "text-gray-700"
                                  } group flex rounded-md items-center w-full px-2 py-2 text-sm`}
                                >
                                  Download
                                </button>
                              )}
                            </Menu.Item>

                            <Menu.Item>
                              {({ active }) => (
                                <button
                                  onClick={() => openDeleteModal(item.id)}
                                  className={`${
                                    active
                                      ? "bg-red-100 text-red-700"
                                      : "text-red-500"
                                  } group flex rounded-md items-center w-full px-2 py-2 text-sm`}
                                >
                                  Delete
                                </button>
                              )}
                            </Menu.Item>
                          </div>
                        </Menu.Items>
                      </Transition>
                    </Menu>
                  </div>
                </div>
              );
            })}
      </div>

      <Transition.Root show={isDeleteOpen} as={Fragment}>
        <Dialog
          as="div"
          className="fixed inset-0 overflow-y-auto"
          initialFocus={cancelButtonRef}
          onClose={setIsDeleteOpen}
        >
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0"
              enterTo="opacity-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100"
              leaveTo="opacity-0"
            >
              <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
            </Transition.Child>

            {/* This element is to trick the browser into centering the modal contents. */}
            <span
              className="hidden sm:inline-block sm:align-middle sm:h-screen"
              aria-hidden="true"
            >
              &#8203;
            </span>
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
              enterTo="opacity-100 translate-y-0 sm:scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 translate-y-0 sm:scale-100"
              leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
            >
              <div className="relative inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full sm:p-6">
                <div className="sm:flex sm:items-start">
                  <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-red-100 sm:mx-0 sm:h-10 sm:w-10">
                    <ExclamationIcon
                      className="h-6 w-6 text-red-600"
                      aria-hidden="true"
                    />
                  </div>
                  <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                    <Dialog.Title
                      as="h3"
                      className="text-lg leading-6 font-medium text-gray-900"
                    >
                      Delete Asset
                    </Dialog.Title>
                    <div className="mt-2">
                      <p className="text-sm text-gray-500">
                        Are you sure you want to delete this asset? This data
                        will be permanently removed from our servers forever.
                        This action cannot be undone.
                      </p>
                    </div>
                  </div>
                </div>
                <div className="mt-5 sm:mt-4 sm:flex sm:flex-row-reverse">
                  <button
                    type="button"
                    className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:ml-3 sm:w-auto sm:text-sm"
                    onClick={confirmDelete}
                  >
                    Delete
                  </button>
                  <button
                    type="button"
                    className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 sm:mt-0 sm:w-auto sm:text-sm"
                    onClick={cancelDelete}
                    ref={cancelButtonRef}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </Transition.Child>
          </div>
        </Dialog>
      </Transition.Root>
    </>
  );
};

export default Grid;
