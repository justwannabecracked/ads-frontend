"use client";
import {
  Menu,
  Tab,
  TabGroup,
  Transition,
  Dialog,
  Popover,
} from "@headlessui/react";
import React, {
  Dispatch,
  Fragment,
  SetStateAction,
  useRef,
  useState,
  useLayoutEffect,
} from "react";
import Filters from "./filters";
import {
  PlayIcon,
  ChevronDownIcon,
  DotsVerticalIcon,
} from "@heroicons/react/solid"; // Added DotsVerticalIcon
import ReactPlayer from "react-player";
import noMedia from "../../../../../public/images/nomedia.png";
import { IoIosWarning } from "react-icons/io";
import { useMediaLibraryState } from "@/api/context/MediaLibraryContext";
import toast from "react-hot-toast";

export type ItemsType = {
  id: string;
  type: string;
  thumbnail?: string;
  src: string;
  dimensions: string;
  fileSize: string;
  status?: "pending" | "uploading" | "failed" | "success";
  progress?: number;
  error?: string;
  name: string;
  size: number;
  file: File;
  presigned?: {
    uploadUrl: string;
    assetUrl: string;
    mimetype: string;
    key: string;
  };
  isReplacing?: boolean;
};

type FileGroup = {
  id: string;
  files: ItemsType[];
};

const UploadMediaForm = ({
  setIsOpenModal,
}: {
  setIsOpenModal: Dispatch<SetStateAction<boolean>>;
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dropZoneRef = useRef<HTMLDivElement>(null);
  const replaceFileRef = useRef<HTMLInputElement>(null); // New ref for replace file input
  const [assets, setAssets] = useState<ItemsType[]>([]);
  const [distribution, setDistribution] = useState<"one" | "group">("one");
  const [selectedTab, setSelectedTab] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [failedImages, setFailedImages] = useState(0);
  const [failedVideos, setFailedVideos] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [showDuplicatePopup, setShowDuplicatePopup] = useState(false);
  const [duplicateFile, setDuplicateFile] = useState<File | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [categorizeFile, setCategorizeFile] = useState<File | null>(null);
  const [selectedPlacementIds, setSelectedPlacementIds] = useState<number[]>(
    []
  );
  const [showAdjustItemsModal, setShowAdjustItemsModal] = useState(false);

  const [filePermissions, setFilePermissions] = useState<
    Record<string, number[]>
  >({});
  const [replacingAssetId, setReplacingAssetId] = useState<string | null>(null);

  const {
    loading,
    getPresigned,
    uploadPresigned,
    validateMedia,
    placements,
    getPlacements,
    postPresigned,
  } = useMediaLibraryState();

  useLayoutEffect(() => {
    getPlacements();
  }, []);

  const filteredItems = assets.filter((item) => {
    let tabFilter = true;
    if (selectedTab === 1) tabFilter = item.type === "image";
    if (selectedTab === 2) tabFilter = item.type === "video";

    let statusFilterResult = true;
    if (statusFilter === "success")
      statusFilterResult = item.status === "success";
    if (statusFilter === "failed")
      statusFilterResult = item.status === "failed";

    return tabFilter && statusFilterResult;
  });

  const handleBrowseClick = () => {
    fileInputRef.current?.click();
  };

  const isYouTubeUrl = (url: string) => /youtu\.?be/.test(url);
  const [playingId, setPlayingId] = useState<string | null>(null);

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 KB";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const getImageDimensions = (
    file: File
  ): Promise<{ width: number; height: number }> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.src = URL.createObjectURL(file);
      img.onload = () => {
        resolve({ width: img.width, height: img.height });
        URL.revokeObjectURL(img.src);
      };
      img.onerror = () => resolve({ width: 0, height: 0 });
    });
  };

  const getVideoDimensions = (
    file: File
  ): Promise<{ width: number; height: number }> => {
    return new Promise((resolve) => {
      const video = document.createElement("video");
      video.src = URL.createObjectURL(file);
      video.onloadedmetadata = () => {
        resolve({ width: video.videoWidth, height: video.videoHeight });
        URL.revokeObjectURL(video.src);
      };
      video.onerror = () => resolve({ width: 0, height: 0 });
    });
  };

  const prepareFileUpload = async (file: File) => {
    try {
      const presigned = await getPresigned(file);
      await uploadPresigned({ url: presigned.uploadUrl, file });
      return { file, presigned };
    } catch (err) {
      console.log("Failed to upload file:", file.name, err);
      toast.error(`Failed to upload ${file.name}`);
      throw err;
    }
  };

  const descriptors = new Set([
    "square",
    "story",
    "reel",
    "feed",
    "vertical",
    "horizontal",
    "landscape",
    "portrait",
    "post",
  ]);
  const numericPattern = /^\d+([:xX\-_])\d+$/;
  function extractBaseName(filename: string): string {
    const name = filename.toLowerCase().replace(/\.[^/.]+$/, "");
    const parts = name.split(/[\s_]/);
    while (parts.length > 1) {
      const last = parts[parts.length - 1];
      if (numericPattern.test(last) || descriptors.has(last)) {
        parts.pop();
      } else {
        break;
      }
    }
    let base = parts.join("_");
    const attachedPattern = new RegExp(
      `^(.*?)(?:(?:${Array.from(descriptors).join("|")})|\\d+[:xX\\-_]\\d+)$`
    );
    const attachedMatch = base.match(attachedPattern);
    if (attachedMatch) {
      base = attachedMatch[1];
    }
    return base;
  }

  const saveCategorization = async () => {
    if (categorizeFile) {
      const placementIds = selectedPlacementIds;
      const fileItem = assets.find((f) => f.file.name === categorizeFile.name);
      if (!fileItem || !fileItem.presigned) return;

      try {
        await validateMedia({
          url: fileItem.presigned.assetUrl,
          mimetype: fileItem.presigned.mimetype,
          key: fileItem.presigned.key,
          fileName: fileItem.file.name,
          placements: placementIds,
        });

        setFilePermissions((prev) => ({
          ...prev,
          [categorizeFile.name]: placementIds,
        }));

        toast.success(`Validated ${categorizeFile.name} successfully`);
      } catch (error) {
        console.log("Validation failed:", error);
        toast.error(`Validation failed for ${categorizeFile.name}`);
      }

      setCategorizeFile(null);
      setSelectedPlacementIds([]);
    }
  };

  const handleReplaceAsset = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    if (!replacingAssetId) return; // Ensure we know which asset to replace
    const file = event.target.files?.[0];
    if (!file) return;

    // Set isReplacing to true for the target asset
    setAssets((prev) =>
      prev.map((asset) =>
        asset.id === replacingAssetId ? { ...asset, isReplacing: true } : asset
      )
    );

    setIsProcessing(true);
    const type = file.type.startsWith("image/")
      ? "image"
      : file.type.startsWith("video/")
      ? "video"
      : "other";
    const fileSize = formatFileSize(file.size);
    const maxSize = 5 * 1024 * 1024;

    let dimensions = "Unknown";
    if (type === "image") {
      const { width, height } = await getImageDimensions(file);
      dimensions = `${width}x${height}`;
    } else if (type === "video") {
      const { width, height } = await getVideoDimensions(file);
      dimensions = `${width}x${height}`;
    }

    let presigned;
    try {
      const uploadResult = await prepareFileUpload(file);
      presigned = uploadResult.presigned;
    } catch (err) {
      setAssets((prev) =>
        prev.map((asset) =>
          asset.id === replacingAssetId
            ? {
                ...asset,
                status: "failed",
                error: `Failed to upload ${file.name}`,
                progress: 0,
                isReplacing: false, // Reset isReplacing on failure
              }
            : asset
        )
      );
      if (type === "image") {
        setFailedImages((prev) => prev + 1);
      } else if (type === "video") {
        setFailedVideos((prev) => prev + 1);
      }
      setIsProcessing(false);
      setReplacingAssetId(null);
      if (event.target) event.target.value = "";
      return;
    }

    // Update failure counts for the old asset if it was failed
    const oldAsset = assets.find((asset) => asset.id === replacingAssetId);
    if (oldAsset && oldAsset.status === "failed") {
      if (oldAsset.type === "image") {
        setFailedImages((prev) => prev - 1);
      } else if (oldAsset.type === "video") {
        setFailedVideos((prev) => prev - 1);
      }
    }

    // Update the asset with new file details and reset isReplacing
    setAssets((prev) =>
      prev.map((asset) =>
        asset.id === replacingAssetId
          ? {
              ...asset,
              type,
              src: URL.createObjectURL(file),
              dimensions,
              fileSize,
              status: file.size > maxSize ? "failed" : "pending",
              progress: 0,
              error: file.size > maxSize ? "File size too large" : undefined,
              name: file.name,
              size: file.size,
              file,
              presigned,
              ...(type === "video" && { thumbnail: noMedia.src }),
              isReplacing: false, // Reset isReplacing on success
            }
          : asset
      )
    );

    if (file.size > maxSize) {
      if (type === "image") {
        setFailedImages((prev) => prev + 1);
      } else if (type === "video") {
        setFailedVideos((prev) => prev + 1);
      }
    }

    setIsProcessing(false);
    setReplacingAssetId(null);
    if (event.target) event.target.value = "";
  };

  // New handler for deleting an asset
  const handleDeleteAsset = (assetId: string) => {
    setAssets((prev) => {
      const asset = prev.find((a) => a.id === assetId);
      if (asset && asset.status === "failed") {
        if (asset.type === "image") {
          setFailedImages((prevCount) => prevCount - 1);
        } else if (asset.type === "video") {
          setFailedVideos((prevCount) => prevCount - 1);
        }
      }
      return prev.filter((a) => a.id !== assetId);
    });
    setFilePermissions((prev) => {
      const updated = { ...prev };
      const asset = assets.find((a) => a.id === assetId);
      if (asset) delete updated[asset.name];
      return updated;
    });
  };

  const processFile = async (file: File) => {
    const isDuplicate = assets.some(
      (asset) => asset.name === file.name && asset.size === file.size
    );

    if (isDuplicate) {
      setDuplicateFile(file);
      setShowDuplicatePopup(true);
      return;
    }

    const id = `asset-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const type = file.type.startsWith("image/")
      ? "image"
      : file.type.startsWith("video/")
      ? "video"
      : "other";
    const src = URL.createObjectURL(file);
    const fileSize = formatFileSize(file.size);
    const maxSize = 5 * 1024 * 1024;

    let dimensions = "Unknown";
    if (type === "image") {
      const { width, height } = await getImageDimensions(file);
      dimensions = `${width}x${height}`;
    } else if (type === "video") {
      const { width, height } = await getVideoDimensions(file);
      dimensions = `${width}x${height}`;
    }

    let presigned;
    try {
      const uploadResult = await prepareFileUpload(file);
      presigned = uploadResult.presigned;
    } catch (err) {
      setAssets((prev) => [
        ...prev,
        {
          id,
          type,
          src,
          dimensions,
          fileSize,
          status: "failed",
          progress: 0,
          error: `Failed to upload ${file.name}`,
          name: file.name,
          size: file.size,
          file,
          ...(type === "video" && { thumbnail: noMedia.src }),
        },
      ]);
      if (type === "image") {
        setFailedImages((prev) => prev + 1);
      } else if (type === "video") {
        setFailedVideos((prev) => prev + 1);
      }
      return;
    }

    const newAsset: ItemsType = {
      id,
      type,
      src,
      dimensions,
      fileSize,
      status: file.size > maxSize ? "failed" : "pending",
      progress: 0,
      error: file.size > maxSize ? "File size too large" : undefined,
      name: file.name,
      size: file.size,
      file,
      presigned,
      ...(type === "video" && { thumbnail: noMedia.src }),
    };

    setAssets((prev) => [...prev, newAsset]);

    if (file.size > maxSize) {
      if (type === "image") {
        setFailedImages((prev) => prev + 1);
      } else if (type === "video") {
        setFailedVideos((prev) => prev + 1);
      }
    }
  };

  const handleAcceptDuplicate = async () => {
    if (duplicateFile) {
      await processFile(duplicateFile);
      setShowDuplicatePopup(false);
      setDuplicateFile(null);
    }
  };

  const handleRejectDuplicate = () => {
    setShowDuplicatePopup(false);
    setDuplicateFile(null);
  };

  // const handleFileInputChange = async (
  //   e: React.ChangeEvent<HTMLInputElement>
  // ) => {
  //   const files = e.target.files;
  //   if (!files || files.length === 0) return;

  //   setIsProcessing(true);
  //   for (const file of Array.from(files)) {
  //     await processFile(file);
  //   }
  //   setIsProcessing(false);
  //   if (fileInputRef.current) fileInputRef.current.value = "";
  // };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (!files || files.length === 0) return;

    setIsProcessing(true);
    for (const file of Array.from(files)) {
      await processFile(file);
    }
    setIsProcessing(false);
  };

  // const handleUpload = async () => {
  //   setIsUploading(true);
  //   setFailedImages(0);
  //   setFailedVideos(0);

  //   const uploadableAssets = assets.filter(
  //     (asset) => asset.status === "pending"
  //   );

  //   let groups: FileGroup[] = [];
  //   if (distribution === "group") {
  //     const grouped: Record<string, ItemsType[]> = {};
  //     uploadableAssets.forEach((asset) => {
  //       const base = extractBaseName(asset.name);
  //       if (!grouped[base]) grouped[base] = [];
  //       grouped[base].push(asset);
  //     });
  //     groups = Object.entries(grouped).map(([base, files]) => ({
  //       id: base,
  //       files,
  //     }));
  //   } else {
  //     groups = uploadableAssets.map((asset, idx) => ({
  //       id: `item-${idx + 1}`,
  //       files: [asset],
  //     }));
  //   }

  //   const postTasks = groups.map(async (group) => {
  //     setAssets((prev) =>
  //       prev.map((a) =>
  //         group.files.some((f) => f.id === a.id)
  //           ? { ...a, status: "uploading", progress: 0 }
  //           : a
  //       )
  //     );

  //     try {
  //       if (distribution === "group" && group.files.length > 1) {
  //         const parentFile =
  //           group.files.find((file) => file.name.includes("1:1")) ||
  //           group.files[0];
  //         const children = group.files.filter((file) => file !== parentFile);

  //         await postPresigned({
  //           parent: {
  //             url: parentFile.presigned!.assetUrl,
  //             mimetype: parentFile.presigned!.mimetype,
  //             key: parentFile.presigned!.key,
  //             fileName: parentFile.name,
  //             placements: filePermissions[parentFile.name] || [],
  //           },
  //           children: children.map((child) => ({
  //             url: child.presigned!.assetUrl,
  //             mimetype: child.presigned!.mimetype,
  //             key: child.presigned!.key,
  //             fileName: child.name,
  //           })),
  //         });
  //       } else {
  //         const onlyFile = group.files[0];
  //         await postPresigned({
  //           parent: {
  //             url: onlyFile.presigned!.assetUrl,
  //             mimetype: onlyFile.presigned!.mimetype,
  //             key: onlyFile.presigned!.key,
  //             fileName: onlyFile.name,
  //             placements: filePermissions[onlyFile.name] || [],
  //           },
  //         });
  //       }

  //       setAssets((prev) =>
  //         prev.map((a) =>
  //           group.files.some((f) => f.id === a.id)
  //             ? { ...a, status: "success", progress: 100 }
  //             : a
  //         )
  //       );
  //     } catch (err) {
  //       console.log("Upload failed for group:", group.id, err);
  //       toast.error(`Upload failed for ${group.id}`);
  //       setAssets((prev) =>
  //         prev.map((a) =>
  //           group.files.some((f) => f.id === a.id)
  //             ? { ...a, status: "failed", error: "Upload failed", progress: 0 }
  //             : a
  //         )
  //       );
  //       group.files.forEach((file) => {
  //         if (file.type === "image") {
  //           setFailedImages((prev) => prev + 1);
  //         } else if (file.type === "video") {
  //           setFailedVideos((prev) => prev + 1);
  //         }
  //       });
  //     }
  //   });

  //   await Promise.all(postTasks);
  //   setIsUploading(false);
  // };

  const Grid = ({ items }: { items: ItemsType[] }) => (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
      {items.map((item) => {
        const isPlaying = playingId === item.id;
        const isVideo = item.type === "video";
        function shortenName(name: string): string {
          if (name.length <= 10) return name;
          return `${name.slice(0, 5)}...${name.slice(-5)}`;
        }

        return (
          <div key={item.id} className="relative group rounded-lg shadow py-2">
            <div className="relative aspect-square rounded-lg bg-gray-100 w-[90%] mx-auto h-[75%]">
              {isVideo && isPlaying ? (
                isYouTubeUrl(item.src) ? (
                  <ReactPlayer
                    url={item.src}
                    light={item.thumbnail || noMedia.src}
                    playing
                    controls
                    width="100%"
                    height="100%"
                  />
                ) : (
                  <video
                    src={item.src}
                    controls
                    autoPlay
                    className="w-full h-full object-cover rounded-md"
                  />
                )
              ) : (
                <>
                  <img
                    src={isVideo ? item.thumbnail || noMedia.src : item.src}
                    alt={item.fileSize}
                    className="w-full h-full object-cover rounded-lg"
                  />
                  {item.type === "video" && item.status !== "failed" && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div
                        onClick={() => setPlayingId(item.id)}
                        className="bg-white bg-opacity-70 rounded-full p-2"
                      >
                        <PlayIcon className="h-6 w-6 text-gray-800" />
                      </div>
                    </div>
                  )}
                  {item.status === "pending" && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 rounded-xl">
                      <p className="text-white text-xs">Ready to upload</p>
                    </div>
                  )}
                  {item.isReplacing && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 rounded-xl">
                      <p className="text-white text-xs">Replacing...</p>
                    </div>
                  )}
                  {item.status === "uploading" && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black bg-opacity-50 rounded-xl">
                      <div className="w-3/4 bg-gray-200 rounded-full h-2 overflow-hidden">
                        <div
                          className="bg-green-500 h-2 rounded-full transition-all duration-200"
                          style={{ width: `${item.progress}%` }}
                        />
                      </div>
                      <p className="text-white text-xs mt-1">Uploading...</p>
                    </div>
                  )}
                  {item.status === "failed" && !item.isReplacing && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 rounded-xl">
                      <div className="text-red-500 lg:text-sm text-xs flex flex-col items-center justify-center text-center">
                        <IoIosWarning size={30} />
                        {item.error}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
            <div className="mt-1 px-2">
              <div className="flex items-center justify-between">
                <h3 className="text-sm mb-1">{shortenName(item.name)}</h3>
                <div className="mt-1">
                  <Popover className="relative">
                    <Popover.Button className="text-gray-500 hover:text-gray-700 focus:outline-none">
                      <DotsVerticalIcon className="h-5 w-5" />
                    </Popover.Button>
                    <Popover.Panel className="absolute right-0 z-10 mt-2 w-40 bg-white border border-gray-200 rounded-md shadow-lg py-2">
                      {item.status !== "failed" && (
                        <button
                          onClick={() => {
                            setCategorizeFile(item.file);
                            setSelectedPlacementIds(
                              filePermissions[item.name] || []
                            );
                          }}
                          className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        >
                          Categorize
                        </button>
                      )}
                      <button
                        onClick={() => {
                          setReplacingAssetId(item.id);
                          replaceFileRef.current?.click();
                        }}
                        className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      >
                        Replace Asset
                      </button>
                      <button
                        onClick={() => handleDeleteAsset(item.id)}
                        className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
                      >
                        Delete Asset
                      </button>
                    </Popover.Panel>
                  </Popover>
                  {/* <input
                    type="file"
                    ref={replaceFileRef}
                    className="hidden"
                    accept="image/*,video/*"
                    onChange={(e) => handleReplaceAsset(item.id, e)}
                  /> */}
                </div>
              </div>
              <div className="text-sm text-gray-500 flex gap-2 items-center">
                <small>{item.dimensions}</small> •{" "}
                <small>{item.fileSize}</small>
              </div>
            </div>
          </div>
        );
      })}

      <input
        type="file"
        ref={replaceFileRef}
        className="hidden"
        accept="image/*,video/*"
        onChange={handleReplaceAsset}
      />
    </div>
  );

  const totalFailed = failedImages + failedVideos;
  let failureMessage = "";
  if (totalFailed > 0) {
    if (failedImages > 0 && failedVideos === 0) {
      failureMessage = `${failedImages} ${
        failedImages === 1 ? "image" : "images"
      } failed`;
    } else if (failedVideos > 0 && failedImages === 0) {
      failureMessage = `${failedVideos} ${
        failedVideos === 1 ? "video" : "videos"
      } failed`;
    } else {
      failureMessage = `${totalFailed} images/videos failed`;
    }
  }

  const handleFileInputChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    // Process the selected files
    const newAssets: ItemsType[] = Array.from(files).map((file) => ({
      id: `asset-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: file.name,
      file,
      type: file.type.startsWith("image/")
        ? "image"
        : file.type.startsWith("video/")
        ? "video"
        : "other",
      src: URL.createObjectURL(file),
      status: "pending",
      dimensions: "Unknown",
      fileSize: formatFileSize(file.size),
      size: file.size,
    }));

    setAssets((prev) => [...prev, ...newAssets]);
  };

  const handleUpload = () => {
    setIsOpenModal(false);

    setShowAdjustItemsModal(true);
  };

  return (
    <>
      <Transition.Root show={!!categorizeFile} as={Fragment}>
        <Dialog
          as="div"
          onClose={() => setCategorizeFile(null)}
          className="relative z-50"
        >
          <div className="fixed inset-0 bg-black bg-opacity-30" />
          <div className="fixed inset-0 overflow-y-auto">
            <div className="flex min-h-full items-center justify-center p-4">
              <Dialog.Panel className="bg-white rounded-lg p-6 max-w-md w-full">
                <Dialog.Title className="text-lg font-medium mb-4">
                  Categorize {categorizeFile?.name}
                </Dialog.Title>

                <Popover className="relative w-full">
                  {({ open }) => (
                    <>
                      <Popover.Button className="w-full border rounded p-2 text-left">
                        {selectedPlacementIds.length > 0
                          ? `${selectedPlacementIds.length} placements selected`
                          : "Select placements"}
                      </Popover.Button>

                      <Transition
                        as={Fragment}
                        enter="transition ease-out duration-200"
                        enterFrom="opacity-0 translate-y-1"
                        enterTo="opacity-100 translate-y-0"
                        leave="transition ease-in duration-150"
                        leaveFrom="opacity-100 translate-y-0"
                        leaveTo="opacity-0 translate-y-1"
                      >
                        <Popover.Panel className="absolute z-10 mt-2 w-full bg-white rounded-md shadow-lg p-4">
                          <div className="flex flex-col gap-2 max-h-60 overflow-y-auto">
                            {(placements || []).map((placement: any) => (
                              <label
                                key={placement.id}
                                className="flex items-center gap-2 text-sm"
                              >
                                <input
                                  type="checkbox"
                                  checked={selectedPlacementIds.includes(
                                    placement.id
                                  )}
                                  onChange={(e) => {
                                    if (e.target.checked) {
                                      setSelectedPlacementIds((prev) => [
                                        ...prev,
                                        placement.id,
                                      ]);
                                    } else {
                                      setSelectedPlacementIds((prev) =>
                                        prev.filter((id) => id !== placement.id)
                                      );
                                    }
                                  }}
                                />
                                {placement.name}
                              </label>
                            ))}
                          </div>
                        </Popover.Panel>
                      </Transition>
                    </>
                  )}
                </Popover>

                <div className="mt-6 flex justify-end gap-2">
                  <button
                    onClick={() => setCategorizeFile(null)}
                    className="px-4 py-2 border rounded"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={saveCategorization}
                    className="px-4 py-2 bg-teal-500 text-white rounded"
                  >
                    Save
                  </button>
                </div>
              </Dialog.Panel>
            </div>
          </div>
        </Dialog>
      </Transition.Root>

      <div className="fixed w-full h-screen inset-0 bg-black/80 flex items-center justify-center z-50">
        <div
          className={`bg-white rounded-2xl shadow-lg w-full max-w-4xl max-h-[95vh] flex flex-col ${
            distribution === "group"
              ? "overflow-y-auto custom-scrollbar"
              : "overflow-hidden"
          }`}
        >
          <div
            className={`w-full max-w-[99%] max-h-[95vh] flex flex-col ${
              distribution === "group" && "overflow-y-auto custom-scrollbar"
            }`}
          >
            <div className="flex justify-between items-start px-4 pt-2">
              <div>
                <h2 className="text-lg font-semibold text-gray-800">
                  Upload Your Creative Assets
                </h2>
                <p className="text-sm text-gray-500 font-light mb-4">
                  You can upload images, videos, and text-based assets
                </p>
              </div>
              <button
                onClick={() => setIsOpenModal(false)}
                className="text-gray-500 hover:text-gray-700 shadow rounded-full p-1"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <hr />

            <div className="mb-4 mt-3 px-4">
              <p className="text-sm text-gray-700 mb-2 font-semibold tracking-wide">
                Distribute media into assets
              </p>
              <div className="flex space-x-4 font-light mt-3">
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="distribution"
                    value="one"
                    checked={distribution === "one"}
                    onChange={() => setDistribution("one")}
                    className="form-radio text-white primary-600"
                  />
                  <span className="ml-2 text-sm text-gray-700">
                    One asset per item
                  </span>
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="distribution"
                    value="group"
                    checked={distribution === "group"}
                    onChange={() => setDistribution("group")}
                    className="form-radio text-teal-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">
                    Group assets by name
                  </span>
                </label>
              </div>
            </div>

            {distribution === "group" && (
              <div className="p-5">
                <div className="bg-[#FCF0ED] border-2 border-[#FD9BA3] rounded-md p-4 w-full text-gray-700 text-sm">
                  <p className="font-medium">
                    To group your media assets, use a shared prefix plus a valid
                    suffix. The suffix can represent:
                  </p>
                  <ul className="list-disc pl-6 mt-2 space-y-1">
                    <li>Aspect Ratio: e.g., 1:1, 4:5, 9:16, 16:9, 1.91:1</li>
                    <li>
                      Pixel Dimensions: e.g., 1080×1080, 1080×1350, 1080×1920,
                      1920×1080, 1200×628
                    </li>
                    <li>Descriptor: e.g., post, feed, story</li>
                  </ul>
                  <p className="mt-2">
                    Allowed separators: colon (:), underscore (_), or dash (-)
                  </p>
                  <p className="mt-2 font-medium">Example:</p>
                  <div className="mt-1 bg-red-50 p-3 rounded">
                    <p>
                      For instance, naming files Google_1080x1080.png and
                      Google_1:1.png will automatically group them together.
                    </p>
                    <p className="mt-2">
                      Files with the same prefix and a recognized suffix are
                      grouped as one asset; any files that don't match are
                      treated separately.
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div
              ref={dropZoneRef}
              onDragOver={handleDragOver}
              onDragEnter={handleDragEnter}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`border-2 border-dashed ${
                isDragging ? "border-teal-500 bg-teal-50" : "border-gray-300"
              } rounded-lg p-8 text-center mb-4 mx-4 relative`}
            >
              {isProcessing && (
                <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-70">
                  <p className="text-sm text-gray-700">Processing files...</p>
                </div>
              )}
              <div className="flex justify-center mb-4">
                <div className="bg-gray-100 rounded-full p-3">
                  <svg
                    className="w-6 h-6 text-gray-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                    />
                  </svg>
                </div>
              </div>

              <div className="text-sm text-gray-700 mb-8">
                Drag & drop your files here or <br />
                <div className="flex items-center justify-center gap-1">
                  <p>click</p>
                  <button
                    type="button"
                    onClick={handleBrowseClick}
                    className="font-medium text-teal-500 underline"
                  >
                    Browse Files
                  </button>
                  <p>to select from your device</p>
                </div>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                multiple
                onChange={handleFileInputChange}
                className="hidden"
                accept="image/*,video/*,.txt,.pdf"
              />

              <p className="text-xs text-gray-800 lg:w-[35%] text-center w-full flex items-center justify-center mx-auto font-light">
                Supports PNG, JPG, MP4, and more (Max size: 2MB per file)
              </p>
            </div>

            {assets.length >= 1 && (
              <div
                className={`w-full p-4 flex-1 ${
                  distribution !== "group" ? "overflow-y-auto" : ""
                } custom-scrollbar`}
              >
                <div className="w-full space-y-4 h-full pr-2 custom-scrollbar">
                  <div className="flex items-center justify-between">
                    <h2 className="font-bold">Assets</h2>
                    <p className="font-light text-sm text-gray-500">
                      {assets.length} assets
                    </p>
                  </div>
                  <div>
                    <Tab.Group onChange={setSelectedTab}>
                      <div className="flex justify-between lg:items-center flex-row mb-6 gap-y-5">
                        <Tab.List className="flex py-1 px-1 space-x-1 bg-gray-100 rounded-full w-fit">
                          <Tab as={Fragment}>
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
                          <Tab as={Fragment}>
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
                          <Tab as={Fragment}>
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
                        </Tab.List>
                        <Filters onFilterChange={setStatusFilter} />
                      </div>
                      <Tab.Panels>
                        <Tab.Panel>
                          <Grid items={filteredItems} />
                        </Tab.Panel>
                        <Tab.Panel>
                          <Grid
                            items={filteredItems.filter(
                              (item) => item.type === "image"
                            )}
                          />
                        </Tab.Panel>
                        <Tab.Panel>
                          <Grid
                            items={filteredItems.filter(
                              (item) => item.type === "video"
                            )}
                          />
                        </Tab.Panel>
                      </Tab.Panels>
                    </Tab.Group>
                  </div>
                </div>
              </div>
            )}

            <hr />

            <div className="flex justify-between items-center space-x-3 mt-5 pb-5 px-4 w-full">
              {totalFailed > 0 && (
                <div className="text-red-500 text-sm flex items-center">
                  <svg
                    className="w-5 h-5 mr-1"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zm-1-11a1 1 0 112 0v4a1 1 0 11-2 0V7zm1 9a1 1 0 100-2 1 1 0 000 2z"
                      clipRule="evenodd"
                    />
                  </svg>
                  {failureMessage}
                </div>
              )}
              <div></div>
              <div className="flex space-x-3">
                <button
                  onClick={() => setIsOpenModal(false)}
                  className="px-4 py-2 border border-green-700  text-sm rounded-full text-green-800 hover:bg-gray-100 w-32 font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={handleUpload}
                  disabled={
                    isUploading ||
                    !assets.some((asset) => asset.status === "pending")
                  }
                  className={`px-4 py-2 text-sm rounded-full w-32 font-light ${
                    isUploading ||
                    !assets.some((asset) => asset.status === "pending")
                      ? "primary-800 text-gray-100 cursor-not-allowed"
                      : "primary-800 text-white hover:bg-teal-600"
                  }`}
                >
                  {isUploading ? "Uploading..." : "Upload"}
                </button>
              </div>
            </div>
          </div>
        </div>

        {showDuplicatePopup && duplicateFile && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-md">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                We found duplicate(s)!
              </h3>
              <p className="text-sm text-gray-600 mb-4 shadow-md p-2 rounded-full">
                We found duplicates of some files in your library. What would
                you like to do?
              </p>
              <div className="flex justify-end space-x-4 w-full">
                <button
                  onClick={handleAcceptDuplicate}
                  className="px-4 py-2 border-green-800 border text-green-900 rounded-full hover:bg-gray-100 w-full text-sm"
                >
                  Keep Both
                </button>
                <button
                  onClick={handleRejectDuplicate}
                  className="px-4 py-2 border-green-800 border text-green-900 rounded-full hover:bg-gray-100 w-full text-sm"
                >
                  Replace existing file
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default UploadMediaForm;
