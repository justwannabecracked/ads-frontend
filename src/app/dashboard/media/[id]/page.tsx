"use client";

import React, {
  use,
  useRef,
  useState,
  useEffect,
  forwardRef,
  useImperativeHandle,
  Fragment,
} from "react";
import {
  Dialog,
  Transition,
  Disclosure,
  Combobox,
  Menu,
} from "@headlessui/react";
import {
  CloudDownloadIcon,
  ExclamationCircleIcon,
  PhotographIcon,
  HeartIcon,
  ChatAlt2Icon,
  XIcon,
  ChevronRightIcon,
  ChevronDownIcon,
} from "@heroicons/react/outline";
import toast from "react-hot-toast";
import CustomizeImage from "../../../../../public/images/customize.png";
import { MenuAlt4Icon, ChatAltIcon, TrashIcon } from "@heroicons/react/solid";
import Link from "next/link";
import UploadCustomizeModal from "@/app/dashboard/media/components/UploadCustomizeModal";
import { useParams } from "next/navigation";
import CommentContextProvider, {
  useCommentState,
} from "@/api/context/CommentContext/CommentContext";
import MediaLibraryContextProvider, {
  useMediaLibraryState,
} from "@/api/context/MediaLibraryContext/MediaLibraryContext";
import Quill from "quill";
import "quill/dist/quill.snow.css";
import { Mention } from "quill-mention";
Quill.register("modules/mention", Mention);
import Image from "next/image";
import CommentPin from "../../../../../public/images/commentpin.png";
import Share from "../../../../../public/images/link-forward.png";
import VersionHistoryModal from "../components/versionHistoryModal";
import ShareFileModal from "../components/shareFileModal";
import { FaPlus } from "react-icons/fa";
import { BiLoader } from "react-icons/bi";

export type RichTextEditorHandle = {
  getContent: () => string;
};

const sidebarNavigation = [
  { name: "Download", icon: CloudDownloadIcon },
  { name: "Summary", icon: ExclamationCircleIcon },
  { name: "Metadata", icon: MenuAlt4Icon },
  { name: "Comments", icon: ChatAlt2Icon },
  { name: "Analysis", icon: PhotographIcon },
];

const navigation = {
  social: [
    {
      name: "Facebook",
      href: "#",
      icon: (props: any) => (
        <svg fill="currentColor" viewBox="0 0 24 24" {...props}>
          <path
            fillRule="evenodd"
            d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z"
            clipRule="evenodd"
          />
        </svg>
      ),
    },
    {
      name: "Instagram",
      href: "#",
      icon: (props: any) => (
        <svg fill="currentColor" viewBox="0 0 24 24" {...props}>
          <path
            fillRule="evenodd"
            d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363-.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z"
            clipRule="evenodd"
          />
        </svg>
      ),
    },
    {
      name: "Twitter",
      href: "#",
      icon: (props: any) => (
        <svg fill="currentColor" viewBox="0 0 24 24" {...props}>
          <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" />
        </svg>
      ),
    },
    {
      name: "GitHub",
      href: "#",
      icon: (props: any) => (
        <svg fill="currentColor" viewBox="0 0 24 24" {...props}>
          <path
            fillRule="evenodd"
            d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
            clipRule="evenodd"
          />
        </svg>
      ),
    },
    {
      name: "Dribbble",
      href: "#",
      icon: (props: any) => (
        <svg fill="currentColor" viewBox="0 0 24 24" {...props}>
          <path
            fillRule="evenodd"
            d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10c5.51 0 10-4.48 10-10S17.51 2 12 2zm6.605 4.61a8.502 8.502 0 011.93 5.314c-.281-.054-3.101-.629-5.943-.271-.065-.141-.12-.293-.184-.445a25.416 25.416 0 00-.564-1.236c3.145-1.28 4.577-3.124 4.761-3.362zM12 3.475c2.17 0 4.154.813 5.662 2.148-.152.216-1.443 1.941-4.48 3.08-1.399-2.57-2.95-4.675-3.189-5A8.687 8.687 0 0112 3.475zm-3.633.803a53.896 53.896 0 013.167 4.935c-3.992 1.063-7.517 1.04-7.896 1.04a8.581 8.581 0 014.729-5.975zM3.453 12.01v-.26c.37.01 4.512.065 8.775-1.215.25.477.477.965.694 1.453-.109.033-.228.065-.336.098-4.404 1.42-6.747 5.303-6.942 5.629a8.522 8.522 0 01-2.19-5.705zM12 20.547a8.482 8.482 0 01-5.239-1.8c.152-.315 1.888-3.656 6.703-5.337.022-.01.033-.01.054-.022a35.318 35.318 0 011.823 6.475 8.4 8.4 0 01-3.341.684zm4.761-1.465c-.086-.52-.542-3.015-1.659-6.084 2.679-.423 5.022.271 5.314.369a8.468 8.468 0 01-3.655 5.715z"
            clipRule="evenodd"
          />
        </svg>
      ),
    },
  ],
};

function classNames(...classes: any) {
  return classes.filter(Boolean).join(" ");
}

function PageContent(props: { params: { id: string } }) {
  type MediaSize = {
    url: string;
    alt?: string;
    width: number;
    height: number;
    filesize: number;
  };

  type Media = {
    id?: string;
    url: string;
    imageAlt?: string;
    sizes?: { [key: string]: MediaSize };
    width: number;
    height: number;
    filename?: string;
    filesize?: number;
    createdBy?: {
      firstName: string;
      lastName: string;
    };
    createdAt?: string;
    updatedAt?: string;
    tags?: string[];
    metadata?: {
      [key: string]: any;
    };
    colorAnalysis?: any[];
    faceAnalysis?: any[];
    customMetadata?: {
      id: string;
      fieldName: string;
      fieldValue: string | { name: string }[];
    }[];
  };

  type CommentLocation = {
    message?: string;
    timePosition?: string;
    xposition?: string;
    yposition?: string;
  };
  const [showPin, setShowPin] = useState(false);

  const {
    getMediaById,
    getAssets,
    replaceFile,
    getPresigned,
    uploadPresigned,
  } = useMediaLibraryState();
  const {
    getAllComments,
    getCommentsById,
    getAllUsers,
    deleteCommentsById,
    renameComment,
    getSystemMetadata,
    deleteMetadata,
    getMediaVersions,
  } = useCommentState();

  const [mentionUsers, setMentionUsers] = useState<
    { id: number; name: string }[]
  >([]);

  const params = useParams();
  const id = params.id as string;

  const [media, setMedia] = useState<Media | null>(null);
  const [location, setLocation] = useState<CommentLocation | null>(null);
  const [comment, setComment] = useState<any>(null);
  const [mediaAsset, setMediaAsset] = useState<any>(null);
  const [systemMetadata, SetSystemMetadata] = useState<any>(null);
  const [versionHistory, setVersionHistory] = useState<any>(null);

  const refreshMedia = async () => {
    try {
      const updated = await getMediaById(id);
      setMedia(updated);
    } catch (err) {
      console.log("Failed to refresh media", err);
    }
  };

  useEffect(() => {
    if (!id) return;

    const fetchMedia = async () => {
      try {
        const res = await getAllComments(id);
        const result = await getMediaById(id);
        const ans = await getAssets(id);
        setMedia(result);
        setComment(res);
        setMediaAsset(ans);
        // console.log(result);
        // console.log(res);
      } catch (error) {
        console.log("Error loading media:", error);
      }
    };

    const fetchUsers = async () => {
      try {
        const res = await getAllUsers();
        const formatted = res.map((entry: any) => ({
          id: entry.user.id,
          name: `${entry.user.firstName} ${entry.user.lastName}`,
        }));
        setMentionUsers(formatted);
      } catch (err) {
        console.log("Failed to fetch users:", err);
      }
    };

    const fetchSystemMetadata = async () => {
      try {
        const metadata = await getSystemMetadata();
        SetSystemMetadata(metadata);
      } catch (error) {
        console.log("Error fetching system metadata:", error);
      }
    };

    const fetchMediaVersions = async () => {
      try {
        const versions = await getMediaVersions(id);
        setVersionHistory(versions);
      } catch (error) {
        console.log("Error fetching media versions:", error);
      }
    };

    fetchSystemMetadata();
    fetchMediaVersions();
    fetchMedia();
    fetchUsers();
  }, [id]);

  useEffect(() => {
    const handleUpdate = (e: any) => {
      setComment(e.detail);
    };

    window.addEventListener("comment-updated", handleUpdate);
    return () => window.removeEventListener("comment-updated", handleUpdate);
  }, []);

  const handleCallMetadata = () => {
    getSystemMetadata();
  };

  const RichTextEditor = forwardRef<
    RichTextEditorHandle,
    { users: { id: number; name: string }[] }
  >(({ users }, ref) => {
    const editorRef = useRef<HTMLDivElement>(null);
    const quillRef = useRef<Quill | null>(null);

    const [query, setQuery] = useState("");
    const [filteredUsers, setFilteredUsers] = useState(users);

    useEffect(() => {
      setFilteredUsers(
        users.filter((user) =>
          user.name.toLowerCase().includes(query.toLowerCase())
        )
      );
    }, [query, users]);

    useEffect(() => {
      if (editorRef.current && !quillRef.current) {
        interface MentionItem {
          id: number;
          value: string;
        }

        interface MentionModule {
          allowedChars: RegExp;
          mentionDenotationChars: string[];
          source: (
            searchTerm: string,
            renderList: (items: MentionItem[], searchTerm: string) => void
          ) => void;
          renderItem: (item: MentionItem, searchTerm: string) => string;
          onSelect: (item: MentionItem) => boolean | void;
        }

        interface QuillModules {
          toolbar: {
            container: string;
          };
          mention: MentionModule;
        }

        quillRef.current = new Quill(editorRef.current as HTMLElement, {
          theme: "snow",
          modules: {
            toolbar: {
              container: "#custom-toolbar",
            },
            mention: {
              allowedChars: /^[A-Za-z\s]*$/,
              mentionDenotationChars: ["@"],
              source: function (
                searchTerm: string,
                renderList: (
                  items: { id: number; value: string }[],
                  searchTerm: string
                ) => void
              ) {
                const values = users
                  .filter((user) =>
                    user.name.toLowerCase().includes(searchTerm.toLowerCase())
                  )
                  .map((user) => ({ id: user.id, value: user.name }));
                renderList(values, searchTerm);
              },
              renderItem: function (
                item: { id: number; value: string },
                searchTerm: string
              ) {
                return `${item.value}`;
              },
              onSelect: function (item: { id: number; value: string }) {
                const quill = quillRef.current as Quill;
                const range = quill.getSelection(true);
                if (!range) return false;

                const mentionText = `@${item.value}`;
                quill.deleteText(
                  range.index - item.value.length - 1,
                  item.value.length + 1
                );
                quill.insertText(
                  range.index - item.value.length - 1,
                  mentionText + " "
                );
                quill.setSelection(
                  range.index - item.value.length - 1 + mentionText.length + 1,
                  0
                );

                return false;
              },
            },
          },
          placeholder: "Write something...",
        });
      }

      return () => {
        quillRef.current = null;
      };
    }, [filteredUsers]);

    useImperativeHandle(ref, () => ({
      getContent: () => {
        if (quillRef.current) {
          return quillRef.current.root.innerHTML;
        }
        return "";
      },
    }));

    return (
      <>
        <div
          id="custom-toolbar"
          className="flex flex-row justify-start items-center"
          style={{ borderColor: "white", padding: "2px" }}
        >
          <select className="ql-header" defaultValue="">
            <option value="1">Heading 1</option>
            <option value="2">Heading 2</option>
            <option value="">Normal</option>
          </select>
          <button className="ql-bold" />
          <button className="ql-italic" />
          <button className="ql-underline" />
          <button className="ql-strike" />
          <button className="ql-blockquote" />
          <button className="ql-code-block" />
          <button className="ql-link" />
          <button className="ql-image" />
          <button className="ql-clean" />
        </div>
        <div
          ref={editorRef}
          style={{ height: "150px", borderColor: "white" }}
          className="border-none"
        />
      </>
    );
  });

  RichTextEditor.displayName = "RichTextEditor";

  const [commentBox, setCommentBox] = useState({
    visible: false,
    x: 0,
    y: 0,
  });
  const [query, setQuery] = useState("");
  const [selectedAsset, setSelectedAsset] = useState(null);
  const [selectedUsage, setSelectedUsage] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState(null);
  const [openModal, setOpenModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState("");
  const asset = [{ name: "Main" }, { name: "Supply" }];
  const [justClosed, setJustClosed] = useState(false);

  const filteredAsset =
    query === ""
      ? asset
      : asset.filter((person) => {
          return person.name.toLowerCase().includes(query.toLowerCase());
        });

  const usage = [{ name: "New" }, { name: "Recent" }, { name: "Months" }];

  const filteredUsage =
    query === ""
      ? usage
      : usage.filter((person) => {
          return person.name.toLowerCase().includes(query.toLowerCase());
        });

  const status = [{ name: "True" }, { name: "False" }, { name: "Not Defined" }];

  const filteredStatus =
    query === ""
      ? status
      : status.filter((person) => {
          return person.name.toLowerCase().includes(query.toLowerCase());
        });

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedTab, setSelectedTab] = useState("Download");
  const [openSections, setOpenSections] = useState(["Tags"]);
  const toggleSection = (section: any) => {
    setOpenSections((prev) =>
      prev.includes(section)
        ? prev.filter((s) => s !== section)
        : [...prev, section]
    );
  };

  const tagsMock = media?.tags ?? [];

  const metadataSections = [
    { name: "Tags", content: renderTags },
    { name: "Customize your Metadata", content: renderCustomizeMetadata },
    // { name: "Structured Metadata", content: renderStructuredMetadata },
    { name: "Embedded Metadata", content: renderEmbeddedMetadata },
  ];

  const handleCommentClick = async (commentId: string) => {
    const cmsId = props.params.id;
    try {
      const res = await getCommentsById(cmsId, commentId);
      setLocation({
        message: res.message,
        timePosition: res.timePosition,
        xposition: res.xposition,
        yposition: res.yposition,
      });
      setShowPin(true);
      console.log(res);
    } catch (err) {
      console.log("Failed to fetch comment:", err);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    try {
      await deleteCommentsById(params.id as string, commentId);
      const updatedComments = await getAllComments(params.id as string);
      setComment(updatedComments);
    } catch (error) {
      console.log("Failed to delete comment:", error);
    }
  };

  function renderTags() {
    const [tagInput, setTagInput] = useState("");
    const [tags, setTags] = useState<string[]>(tagsMock);
    const { updateTags } = useCommentState();
    const handleKeyDown = async (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter" && tagInput.trim() !== "") {
        e.preventDefault();
        if (!tags.includes(tagInput.trim())) {
          const newTags = [...tags, tagInput.trim()];
          setTags(newTags);
          setTagInput("");

          try {
            await updateTags({
              cmsId: props.params.id,
              addTags: [tagInput.trim()],
              removeTags: [],
            });
          } catch (err) {
            console.log("Failed to add tag:", err);
          }
        }
      }
    };

    const removeTag = async (tagToRemove: string) => {
      const newTags = tags.filter((tag) => tag !== tagToRemove);
      setTags(newTags);

      try {
        await updateTags({
          cmsId: props.params.id,
          addTags: [],
          removeTags: [tagToRemove],
        });
      } catch (err) {
        console.log("Failed to remove tag:", err);
      }
    };

    return (
      <div className="py-4 space-y-4">
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <span
              key={tag}
              className="bg-gray-200 px-3 py-1 rounded-full text-sm flex items-center"
            >
              {tag}
              <button
                className="ml-2 text-gray-600 hover:text-red-500"
                onClick={() => removeTag(tag)}
              >
                ×
              </button>
            </span>
          ))}
        </div>
        <input
          type="text"
          placeholder="Press enter to add more"
          value={tagInput}
          onChange={(e) => setTagInput(e.target.value)}
          onKeyDown={handleKeyDown}
          className="border border-green-400 p-2 rounded w-full outline-none"
        />
      </div>
    );
  }

  function renderCustomizeMetadata() {
    const handleDelete = async (id: string) => {
      try {
        await deleteMetadata(id);
        if (media) {
          const updatedMetadata =
            media.customMetadata?.filter((field) => field.id !== id) ?? [];

          setMedia((prev) => {
            if (!prev) return null;
            return {
              ...prev,
              customMetadata: updatedMetadata,
            };
          });
        }
      } catch (error) {
        console.log("Failed to delete custom metadata:", error);
      }
    };
    return (
      <div className="py-2 space-y-4">
        {media?.customMetadata && media.customMetadata.length > 0 ? (
          <div className="">
            <div className="flex justify-between items-center flex-row mt-1">
              <div>
                <h3 className="text-sm font-semibold text-gray-700 ">
                  {/* Custom Metadata */}
                </h3>
              </div>
              <div>
                <button
                  onClick={() => {
                    setOpenModal(true);
                  }}
                  type="button"
                  className="inline-flex justify-center items-center px-2.5 py-1.5  text-xs font-medium rounded shadow-sm text-white primary-800"
                >
                  <FaPlus className="w-5 h-5" />{" "}
                  <span className="px-2">Add</span>
                </button>
              </div>
            </div>
            <div className="space-y-2 my-4">
              {media.customMetadata.map((field) => (
                <div
                  key={field.id}
                  className="group flex justify-between items-center flex-row text-base text-gray-600 px-1 py-2 border-b border-gray-200"
                >
                  <div>
                    <span className="font-semibold text-gray-800">
                      {field.fieldName}:
                    </span>{" "}
                    <span className="text-gray-600">
                      {Array.isArray(field.fieldValue)
                        ? field.fieldValue.map((val) => val.name).join(", ")
                        : String(field.fieldValue)}
                    </span>
                  </div>

                  {/* Delete Icon */}
                  <button
                    onClick={() => handleDelete(field.id)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-red-600 hover:text-red-800"
                  >
                    <TrashIcon className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex justify-center items-center flex-col">
            <div>
              <img src={CustomizeImage.src} alt="customize" className="flex" />
            </div>
            <button
              onClick={() => {
                setOpenModal(true);
              }}
              type="button"
              className="flex justify-center items-center px-2.5 py-1.5 my-2 text-xs font-medium rounded shadow-sm text-white primary-800"
            >
              Customize
            </button>

            <p className="text-sm text-gray-500 text-center mt-4">
              No custom metadata available.
            </p>
          </div>
        )}
      </div>
    );
  }

  // function renderStructuredMetadata() {
  //   return (
  //     <div className="py-4 space-y-4">
  //       <Combobox
  //         as="div"
  //         value={selectedAsset}
  //         onChange={(person: any) => setSelectedAsset(person)}
  //       >
  //         <Combobox.Label className="block text-sm font-medium text-gray-500">
  //           Asset Type
  //         </Combobox.Label>
  //         <div className="relative mt-1">
  //           <Combobox.Input
  //             className="w-full rounded-md border border-gray-300 bg-white py-2 pl-3 pr-10 shadow-sm focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500 sm:text-sm"
  //             onChange={(event) => setQuery(event.target.value)}
  //             displayValue={(person: any) => person?.name || "Select"}
  //           />
  //           <Combobox.Button className="absolute inset-y-0 right-0 flex items-center rounded-r-md px-2 focus:outline-none">
  //             <ChevronDownIcon
  //               className="h-5 w-5 text-gray-400"
  //               aria-hidden="true"
  //             />
  //           </Combobox.Button>

  //           {filteredAsset.length > 0 && (
  //             <Combobox.Options className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-gray-500 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
  //               {filteredAsset.map((person) => (
  //                 <Combobox.Option
  //                   key={person.name}
  //                   value={person}
  //                   className={({ active }) =>
  //                     classNames(
  //                       "relative cursor-default select-none py-2 pl-3 pr-9",
  //                       active ? " text-gray-900" : "text-gray-900"
  //                     )
  //                   }
  //                 >
  //                   {({ active, selected }) => (
  //                     <>
  //                       <div className="flex">
  //                         <span
  //                           className={classNames(
  //                             "truncate text-gray-500",
  //                             selected && "font-semibold"
  //                           )}
  //                         >
  //                           {person.name}
  //                         </span>
  //                       </div>

  //                       {selected && (
  //                         <span
  //                           className={classNames(
  //                             "absolute inset-y-0 right-0 flex items-center pr-4",
  //                             active ? "text-white" : "text-green-600"
  //                           )}
  //                         >
  //                           <CheckIcon className="h-5 w-5" aria-hidden="true" />
  //                         </span>
  //                       )}
  //                     </>
  //                   )}
  //                 </Combobox.Option>
  //               ))}
  //             </Combobox.Options>
  //           )}
  //         </div>
  //       </Combobox>
  //       <Combobox
  //         as="div"
  //         value={selectedUsage}
  //         onChange={(person: any) => setSelectedUsage(person)}
  //       >
  //         <Combobox.Label className="block text-sm font-medium text-gray-500">
  //           Usage Rights
  //         </Combobox.Label>
  //         <div className="relative mt-1">
  //           <Combobox.Input
  //             className="w-full rounded-md border border-gray-300 bg-white py-2 pl-3 pr-10 shadow-sm focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500 sm:text-sm"
  //             onChange={(event) => setQuery(event.target.value)}
  //             displayValue={(person: any) => person?.name || "Select"}
  //           />
  //           <Combobox.Button className="absolute inset-y-0 right-0 flex items-center rounded-r-md px-2 focus:outline-none">
  //             <ChevronDownIcon
  //               className="h-5 w-5 text-gray-400"
  //               aria-hidden="true"
  //             />
  //           </Combobox.Button>

  //           {filteredUsage.length > 0 && (
  //             <Combobox.Options className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-gray-500 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
  //               {filteredUsage.map((person) => (
  //                 <Combobox.Option
  //                   key={person.name}
  //                   value={person}
  //                   className={({ active }) =>
  //                     classNames(
  //                       "relative cursor-default select-none py-2 pl-3 pr-9",
  //                       active ? "text-gray-900" : "text-gray-900"
  //                     )
  //                   }
  //                 >
  //                   {({ active, selected }) => (
  //                     <>
  //                       <div className="flex">
  //                         <span
  //                           className={classNames(
  //                             "truncate text-gray-500",
  //                             selected && "font-semibold"
  //                           )}
  //                         >
  //                           {person.name}
  //                         </span>
  //                       </div>

  //                       {selected && (
  //                         <span
  //                           className={classNames(
  //                             "absolute inset-y-0 right-0 flex items-center pr-4",
  //                             active ? "text-white" : "text-green-700"
  //                           )}
  //                         >
  //                           <CheckIcon className="h-5 w-5" aria-hidden="true" />
  //                         </span>
  //                       )}
  //                     </>
  //                   )}
  //                 </Combobox.Option>
  //               ))}
  //             </Combobox.Options>
  //           )}
  //         </div>
  //       </Combobox>
  //       <Combobox
  //         as="div"
  //         value={selectedStatus}
  //         onChange={(person: any) => setSelectedStatus(person)}
  //       >
  //         <Combobox.Label className="block text-sm font-medium text-gray-500">
  //           Status
  //         </Combobox.Label>
  //         <div className="relative mt-1">
  //           <Combobox.Input
  //             className="w-full rounded-md border border-gray-300 bg-white py-2 pl-3 pr-10 shadow-sm focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500 sm:text-sm"
  //             onChange={(event) => setQuery(event.target.value)}
  //             displayValue={(person: any) => person?.name || "Select"}
  //           />
  //           <Combobox.Button className="absolute inset-y-0 right-0 flex items-center rounded-r-md px-2 focus:outline-none">
  //             <ChevronDownIcon
  //               className="h-5 w-5 text-gray-400"
  //               aria-hidden="true"
  //             />
  //           </Combobox.Button>

  //           {filteredStatus.length > 0 && (
  //             <Combobox.Options className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-gray-500 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
  //               {filteredStatus.map((person) => (
  //                 <Combobox.Option
  //                   key={person.name}
  //                   value={person}
  //                   className={({ active }) =>
  //                     classNames(
  //                       "relative cursor-default select-none py-2 pl-3 pr-9",
  //                       active ? "text-gray-900" : "text-gray-900"
  //                     )
  //                   }
  //                 >
  //                   {({ active, selected }) => (
  //                     <>
  //                       <div className="flex">
  //                         <span
  //                           className={classNames(
  //                             "truncate text-gray-500",
  //                             selected && "font-semibold"
  //                           )}
  //                         >
  //                           {person.name}
  //                         </span>
  //                       </div>

  //                       {selected && (
  //                         <span
  //                           className={classNames(
  //                             "absolute inset-y-0 right-0 flex items-center pr-4",
  //                             active ? "text-white" : "text-green-600"
  //                           )}
  //                         >
  //                           <CheckIcon className="h-5 w-5" aria-hidden="true" />
  //                         </span>
  //                       )}
  //                     </>
  //                   )}
  //                 </Combobox.Option>
  //               ))}
  //             </Combobox.Options>
  //           )}
  //         </div>
  //       </Combobox>
  //       <div className="w-full">
  //         <label className="block text-sm font-medium text-gray-500 mb-1">
  //           Expiration Date
  //         </label>
  //         <div className="relative">
  //           <input
  //             type="date"
  //             value={selectedDate}
  //             placeholder="Select"
  //             onChange={(e) => setSelectedDate(e.target.value)}
  //             className="w-full rounded-md border border-gray-300 bg-white py-2 pl-3 pr-2 shadow-sm focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500 sm:text-sm text-gray-700"
  //           />
  //         </div>
  //       </div>
  //       <div className="w-full">
  //         <label className="block text-sm font-medium text-gray-500 mb-1">
  //           SKU
  //         </label>
  //         <div className="relative">
  //           <input
  //             type="text"
  //             placeholder="Enter SKU"
  //             className="w-full rounded-md border border-gray-300 bg-white p-2  focus:outline-none focus:ring-1 focus:ring-green-500 sm:text-sm text-gray-700"
  //           />
  //         </div>
  //       </div>
  //     </div>
  //   );
  // }

  function renderEmbeddedMetadata() {
    function flattenObject(obj: any, prefix = ""): Record<string, any> {
      return Object.keys(obj).reduce((acc, k) => {
        const pre = prefix.length ? `${prefix}.${k}` : k;
        if (
          obj[k] !== null &&
          typeof obj[k] === "object" &&
          !Array.isArray(obj[k])
        ) {
          Object.assign(acc, flattenObject(obj[k], pre));
        } else {
          acc[pre] = obj[k];
        }
        return acc;
      }, {} as Record<string, any>);
    }

    const metadataEntries = media?.metadata
      ? Object.entries(flattenObject(media.metadata))
      : [];

    return (
      <div className="py-2">
        <div className="py-4 space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-2">
              Metadata Fields
            </h3>
            {metadataEntries.length > 0 ? (
              metadataEntries.map(([fullKey, value]) => {
                const simpleKey = fullKey.split(".").pop();
                return (
                  <div
                    key={fullKey}
                    className=" flex justify-between items-center flex-row text-base text-gray-600 px-1 py-2 border-b border-gray-200"
                  >
                    <span className="font-semibold text-gray-800">
                      {simpleKey}:
                    </span>{" "}
                    <span className="">{String(value)}</span>
                  </div>
                );
              })
            ) : (
              <p className="text-sm text-gray-500">
                No embedded metadata found.
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  const renderMetadataSidebar = () => (
    <div className="">
      {metadataSections.map(({ name, content }) => (
        <Disclosure key={name} defaultOpen={openSections.includes(name)}>
          {({ open }) => (
            <div>
              <Disclosure.Button
                onClick={() => toggleSection(name)}
                className="group relative w-full py-2 flex justify-between items-center text-gray-500 text-left"
              >
                <span>{name}</span>
                {open ? (
                  <div className="flex justify-end items-center">
                    <span className="rounded-full bg-green-50 mx-1 p-1">
                      <ChevronDownIcon
                        className="h-5 w-5 text-green-800 "
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                ) : (
                  <>
                    {/* {openSections.includes("Tags") && (
                      <>
                        <span className="inline-flex items-center  text-green-600 ">
                          <FaBolt
                            className="h-3 w-3 text-green-500 "
                            aria-hidden="true"
                          />
                          Autotags
                        </span>
                      </>
                    )} */}
                    <span className="rounded-full bg-green-50 mx-1 p-1">
                      <ChevronRightIcon
                        className="h-5 w-5 text-green-800"
                        aria-hidden="true"
                      />
                    </span>
                  </>
                )}
              </Disclosure.Button>
              <Disclosure.Panel>{open && content()}</Disclosure.Panel>
            </div>
          )}
        </Disclosure>
      ))}
    </div>
  );

  const optionalContent = () => {
    switch (selectedTab) {
      case "Download":
        return (
          <div>
            <div className="p-2">
              <h1 className="py-4 text-2xl">Download Options</h1>
              <div className="grid gap-2 grid-cols-2">
                {/* {navigation.social.map((item) => (
                  <Link
                    key={item.name}
                    href={item.href}
                    className="text-gray-400 hover:text-gray-500 m-2"
                  >
                    <button
                      type="button"
                      className="inline-flex items-center w-full px-3 py-2 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-400 bg-white outline-none ring-2 ring-offset-2 ring-gray-400"
                    >
                      <item.icon className="h-6 w-6" aria-hidden="true" />
                      <span className="px-2">{item.name}</span>
                    </button>
                  </Link>
                ))} */}
              </div>
              <h2 className="py-4 border-t ">Mapped Objects</h2>
              {mediaAsset && mediaAsset.docs.length > 0 ? (
                <div className="flex flex-wrap gap-4 p-3">
                  {Object.entries(mediaAsset.docs).map(([key, sizeObj]) => {
                    const size = sizeObj as {
                      url: string;
                      width: number;
                      height: number;
                      [key: string]: any;
                    };
                    return (
                      <div
                        key={key}
                        className="flex justify-between items-center p-2 w-full"
                      >
                        <div className="inline-flex items-center flex-shrink-0 self-center">
                          <img
                            src={size?.url}
                            className="w-20 h-16 object-center object-cover rounded-lg"
                          />
                          <div className="px-2 text-sm">
                            <p className="text-xs text-gray-600 font-medium">
                              {size.filename}
                            </p>
                            <p className="text-xs text-gray-600 font-medium">
                              {size.width} x {size.height}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center text-sm text-gray-600">
                          <CloudDownloadIcon className="h-5 w-5" />
                          PNG
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-3 text-gray-500">No Mapped Object Found</div>
              )}
            </div>
          </div>
        );
      case "Summary":
        return (
          <div>
            <div className="py-2 px-4">
              <h1 className="py-4 text-2xl">Summary</h1>
              <div>
                <div className="mt-4 flex items-start justify-between">
                  <div>
                    <h2 className="text-lg font-medium text-gray-900">
                      <span className="sr-only">Details for </span>
                      {media?.filename}
                    </h2>
                    <p className="text-sm font-medium text-gray-500">
                      {media?.filesize} KB
                    </p>
                  </div>
                  <button
                    type="button"
                    className="ml-4 bg-white rounded-full h-8 w-8 flex items-center justify-center text-gray-400 hover:bg-gray-100 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-green-500"
                  >
                    <HeartIcon className="h-6 w-6" aria-hidden="true" />
                    <span className="sr-only">Favorite</span>
                  </button>
                </div>
              </div>
              <div>
                <h3 className="font-medium text-gray-900">Information</h3>
                <dl className="mt-2 border-t border-b border-gray-200 divide-y divide-gray-200">
                  <div className="py-3 flex justify-between text-sm font-medium">
                    <dt className="text-gray-500">Upload By</dt>
                    <dd className="text-gray-900">
                      {(media?.createdBy?.firstName || "") +
                        " " +
                        (media?.createdBy?.lastName || "")}
                    </dd>
                  </div>
                  <div className="py-3 flex justify-between text-sm font-medium">
                    <dt className="text-gray-500">Created</dt>
                    <dd className="text-gray-900">
                      {media?.createdAt
                        ? new Date(media?.createdAt).toLocaleDateString(
                            "en-US",
                            {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            }
                          )
                        : "N/A"}
                    </dd>
                  </div>
                  <div className="py-3 flex justify-between text-sm font-medium">
                    <dt className="text-gray-500">Last Modified</dt>
                    <dd className="text-gray-900">
                      {media?.updatedAt
                        ? new Date(media?.updatedAt).toLocaleDateString(
                            "en-US",
                            {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            }
                          )
                        : "N/A"}
                    </dd>
                  </div>
                  <div className="py-3 flex justify-between text-sm font-medium">
                    <dt className="text-gray-500">Dimensions</dt>
                    <dd className="text-gray-900">
                      {(media?.width || "") + "x" + (media?.height || "")}
                    </dd>
                  </div>
                  <div className="py-3 flex justify-between text-sm font-medium">
                    <dt className="text-gray-500">Resolution</dt>
                    <dd className="text-gray-900">
                      {(media?.createdBy?.firstName || "") +
                        " " +
                        (media?.createdBy?.lastName || "")}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        );
      case "Metadata":
        return (
          <div>
            <div className="py-2 px-4">
              <h1 className="py-4 text-2xl">Metadata</h1>
              <div className="">{renderMetadataSidebar()}</div>
            </div>
          </div>
        );
      case "Comments":
        function highlightMentions(content: string): string {
          return content.replace(
            /@[^\s<]+(?:\s[^\s<]+)?/g,
            (match) =>
              `<span class="text-green-600 font-semibold">${match}</span>`
          );
        }
        return (
          <div>
            <div className="">
              <h1 className="py-4 text-2xl mx-2">Comments</h1>
              <section aria-labelledby="activity-title" className="">
                <div>
                  <div className="">
                    <div className="pt-2">
                      <h6 className="inline-flex items-center text-sm font-medium text-green-700 bg-green-200 rounded-md py-1 mx-2">
                        <ChatAltIcon className="h-5 w-5 text-green-700 " />
                        <span className="px-2">Add Comment</span>
                      </h6>

                      {comment?.data.map((review: any, reviewIdx: any) => (
                        <div key={review.id}>
                          <div
                            className="flex text-sm text-gray-500 space-x-4  p-2 divide-y divide-gray-200"
                            onClick={() => handleCommentClick(review.id)}
                          >
                            <div className="flex-none py-4">
                              {review.createdBy.avatarUrl ? (
                                <img
                                  src={review.createdBy.avatarUrl}
                                  alt=""
                                  className="w-10 h-10 rounded-full object-cover"
                                />
                              ) : (
                                <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-800 font-semibold uppercase">
                                  {review.createdBy.firstName[0]}
                                  {review.createdBy.lastName[0]}
                                </div>
                              )}
                            </div>
                            <div
                              className={classNames(
                                reviewIdx === 0 ? "" : "",
                                "py-2"
                              )}
                            >
                              <div className="flex flex-row justify-between items-center">
                                <div className="font-medium text-gray-900">
                                  {review.createdBy.firstName +
                                    " " +
                                    review.createdBy.lastName}
                                </div>
                                <div>
                                  {new Date(
                                    review.createdAt
                                  ).toLocaleDateString("en-US", {
                                    year: "numeric",
                                    month: "long",
                                    day: "numeric",
                                  })}
                                </div>
                              </div>
                              <div
                                className="text-xs max-w-none text-gray-500"
                                dangerouslySetInnerHTML={{
                                  __html: highlightMentions(review.message),
                                }}
                              />
                            </div>
                          </div>
                          <div className=" px-2 flex justify-end">
                            <button
                              onClick={() => handleDeleteComment(review.id)}
                              className="text-red-500 hover:text-red-700 flex items-center space-x-1 text-xs"
                            >
                              <TrashIcon className="w-4 h-4" />
                              <span>Delete</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            </div>
          </div>
        );
      case "Analysis":
        const colorData = media?.colorAnalysis ?? [];

        return (
          <div>
            <div className="p-2">
              <h1 className="py-4 text-2xl">Analysis</h1>
              {/* Face Detection Section */}
              <section className="p-4 shadow-sm bg-white">
                <h2 className="text-lg font-medium text-gray-700 mb-1">
                  Face Detection
                </h2>
                {media?.faceAnalysis && media.faceAnalysis.length > 0 ? (
                  <>
                    <p className="text-sm text-gray-500 mb-3">
                      {media.faceAnalysis.length} face
                      {media.faceAnalysis.length > 1 ? "s" : ""} detected
                    </p>
                    <div className="flex flex-wrap gap-4">
                      {media.faceAnalysis.map((item, index) => (
                        <div
                          key={item.id || index}
                          className="w-10 h-10 rounded-full overflow-hidden border shadow"
                          title={`Confidence: ${item.face.confidence.toFixed(
                            2
                          )}%`}
                        >
                          <img
                            src={item.face.croppedImageUrl}
                            alt={`Face ${index + 1}`}
                            className="object-cover w-full h-full"
                          />
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <p className="text-sm text-gray-400">No faces detected.</p>
                )}
              </section>

              {/* Color Analysis */}
              <div>
                <h3 className="text-xl text-gray-700 my-2 py-3">
                  Color Analysis
                </h3>
                {colorData.length > 0 ? (
                  <div className="space-y-3">
                    {colorData.map((item, index) => (
                      <div key={index}>
                        <div className="flex justify-between items-center text-sm mb-1">
                          <div className="flex items-center space-x-2">
                            <div
                              className="w-4 h-4 rounded-full"
                              style={{ backgroundColor: item.color.hex }}
                            />
                            <span className="text-gray-700">
                              {item.color.name}
                            </span>
                          </div>
                          <span className="text-gray-500">
                            {item.color.percentage.toFixed(1)}%
                          </span>
                        </div>
                        <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${item.color.percentage}%`,
                              backgroundColor: item.color.hex,
                            }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">
                    No color analysis found.
                  </p>
                )}
              </div>
            </div>
          </div>
        );
      default:
        return <div>Select a tab to see content.</div>;
    }
  };

  function FloatingCommentEditor({
    x,
    y,
    onClose,
    vidTime,
    setComment,
  }: {
    x: number;
    y: number;
    onClose: () => void;
    vidTime?: string;
    setComment: (comments: any) => void;
  }) {
    const editorRef = useRef<RichTextEditorHandle>(null);
    const { createComment, getAllComments } = useCommentState();
    const params = useParams();
    const cmsId = params.id as string;

    const handleSubmit = async () => {
      const message = editorRef.current?.getContent() || "";
      if (!message.trim()) return;

      try {
        await createComment({
          cmsId,
          xPosition: x.toString(),
          yPosition: y.toString(),
          message,
          ...(vidTime ? { vidTime } : { vidTime: "22:30" }),
        });

        const updatedComments = await getAllComments(cmsId);

        if (typeof window !== "undefined") {
          const event = new CustomEvent("comment-updated", {
            detail: updatedComments,
          });
          window.dispatchEvent(event);
        }

        onClose();
      } catch (err) {
        console.log("Failed to create or refresh comments", err);
      }
    };

    return (
      <div
        className="absolute bg-white shadow-xl rounded-lg border w-[600px] z-50"
        style={{ top: y, left: x }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-end p-3 border-b">
          <button onClick={onClose}>
            <XIcon className="w-4 h-4 text-gray-400 hover:text-gray-600" />
          </button>
        </div>
        <div className="p-1 border-b">
          <RichTextEditor ref={editorRef} users={mentionUsers} />
        </div>
        <div className="flex justify-end mt-2 px-3 pb-3">
          <button
            onClick={handleSubmit}
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-1 rounded text-sm"
          >
            Submit
          </button>
        </div>
      </div>
    );
  }

  const renderContent = (selectedTab: any) => {
    const [isUploading, setIsUploading] = useState(false);
    const [replaceFileModalOpen, setReplaceFileModalOpen] = useState(false);
    const [renameOpen, setRenameOpen] = useState(false);
    const [versionOpen, setVersionOpen] = useState(false);
    const [shareOpen, setShareOpen] = useState(false);
    const [newName, setNewName] = useState<string>("");
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [selectedFile, setSelectedFile] = useState<Media | null>(null);
    const handleImageClick = (e: any) => {
      if (selectedTab === "Comments" && !justClosed) {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        setCommentBox({ visible: true, x, y });
      }
    };

    const closeCommentBox = () => {
      setCommentBox({ visible: false, x: 0, y: 0 });
      setJustClosed(true);
      setTimeout(() => setJustClosed(false), 50);
    };

    const handleRenameClick = (file: Media) => {
      setRenameOpen(true);
      setSelectedFile(file);
      setNewName(file.filename ?? "");
    };

    const handleRenameSubmit = async () => {
      if (!newName.trim()) return;

      try {
        await renameComment(
          { cmsId: props.params.id, name: newName },
          async () => {
            const updatedMedia = await getMediaById(props.params.id);
            setMedia(updatedMedia);
          }
        );
        setRenameOpen(false);
      } catch (err) {
        console.log("Error renaming comment:", err);
      }
    };

    const handleReplaceFile = async (file: File, mediaId: string) => {
      setIsUploading(true);

      try {
        if (!file) {
          toast.error("No file selected");
          return;
        }

        const { uploadUrl, assetUrl, mimetype, key } = await getPresigned(file);

        await uploadPresigned({ url: uploadUrl, file });

        await replaceFile(mediaId, {
          url: assetUrl,
          mimetype,
          key,
          fileName: file.name,
        });

        const updatedMedia = await getMediaById(mediaId);
        setMedia(updatedMedia);

        const versions = await getMediaVersions(mediaId);
        setVersionHistory(versions);

        toast.success("File replaced successfully");
      } catch (err: any) {
        toast.error("Failed to replace file: " + err.message);
      } finally {
        setIsUploading(false);
      }
    };

    const handleReplaceFileClick = () => {
      setReplaceFileModalOpen(true);
    };

    const handleCloseReplaceFileModal = () => {
      setReplaceFileModalOpen(false);
    };

    const handleFileReplacement = async (file: File) => {
      if (!file) {
        toast.error("No file selected.");
        return;
      }

      try {
        if (!media?.id) {
          toast.error("Media ID not found");
          return;
        }
        await handleReplaceFile(file, media.id);
        setReplaceFileModalOpen(false);
      } catch (error) {
        toast.error("Failed to replace file.");
      }
    };

    return (
      <div className="relative">
        <div
          className="w-full aspect-w-1 aspect-h-1 bg-gray-200 rounded-lg overflow-hidden xl:aspect-w-7 xl:aspect-h-8 relative"
          onClick={handleImageClick}
        >
          <img
            src={media?.url}
            alt={media?.imageAlt}
            className="w-full object-cover cursor-pointer h-[950px] border border-gray-200 shadow-2xl rounded-xl"
          />
          {commentBox.visible && (
            <FloatingCommentEditor
              x={commentBox.x}
              y={commentBox.y}
              onClose={closeCommentBox}
              setComment={setComment}
            />
          )}
        </div>

        {showPin && (
          <div
            className="absolute z-50"
            style={{
              left: `${location?.xposition}px`,
              top: `${location?.yposition}px`,
            }}
          >
            <div
              className="flex flex-row items-start"
              onClick={() => setShowPin(false)}
            >
              <Image
                src={CommentPin}
                className="w-10 h-10"
                alt="comment location"
              />
              <div className="bg-white rounded-md w-4/5 shadow-lg p-2 m-1">
                <div className="flex items-center">
                  <h3
                    className="text-xs font-medium text-gray-500"
                    dangerouslySetInnerHTML={{
                      __html: location?.message || "",
                    }}
                  ></h3>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="my-4">
          <div className="flex flex-row justify-between items-center">
            <div>
              <p className="text-xl text-gray-600">{media?.filename}</p>
            </div>
            <div className="">
              <Menu as="div" className="relative inline-block text-left">
                <Menu.Button className="inline-flex mx-3 items-center px-6 py-2 border text-gray-500 shadow-sm text-sm font-medium rounded-md bg-transparent focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500">
                  More Options
                  <ChevronDownIcon
                    className="ml-2 -mr-1 h-5 w-5 text-gray-400"
                    aria-hidden="true"
                  />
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
                  <Menu.Items className="absolute right-0 mt-2 w-56 origin-top-right bg-white divide-y divide-gray-100 rounded-md shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none z-50">
                    <div className="px-1 py-1">
                      <Menu.Item>
                        {({ active }) => (
                          <button
                            onClick={() => handleRenameClick(media as Media)}
                            className={`${
                              active
                                ? "bg-gray-100 text-gray-900"
                                : "text-gray-700"
                            } group flex rounded-md items-center w-full px-2 py-2 text-sm`}
                          >
                            Rename File
                          </button>
                        )}
                      </Menu.Item>
                      <Menu.Item>
                        {({ active }) => (
                          <button
                            onClick={handleReplaceFileClick}
                            className={`${
                              active
                                ? "bg-gray-100 text-gray-900"
                                : "text-gray-700"
                            } group flex rounded-md items-center w-full px-2 py-2 text-sm`}
                          >
                            Replace File
                          </button>
                        )}
                      </Menu.Item>
                      <Menu.Item>
                        {({ active }) => (
                          <button
                            onClick={() => setVersionOpen(true)}
                            className={`${
                              active
                                ? "bg-gray-100 text-gray-900"
                                : "text-gray-700"
                            } group flex rounded-md items-center w-full px-2 py-2 text-sm`}
                          >
                            Version History
                          </button>
                        )}
                      </Menu.Item>
                    </div>
                  </Menu.Items>
                </Transition>
              </Menu>

              <Transition.Root show={replaceFileModalOpen} as={Fragment}>
                <Dialog
                  as="div"
                  className="fixed z-10 inset-0 overflow-y-auto"
                  onClose={handleCloseReplaceFileModal}
                >
                  <div className="flex items-center justify-center min-h-screen px-4 py-8">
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

                    <Transition.Child
                      as={Fragment}
                      enter="ease-out duration-300"
                      enterFrom="opacity-0 scale-95"
                      enterTo="opacity-100 scale-100"
                      leave="ease-in duration-200"
                      leaveFrom="opacity-100 scale-100"
                      leaveTo="opacity-0 scale-95"
                    >
                      <div className="inline-block bg-white rounded-xl text-left overflow-hidden shadow-xl transform transition-all align-middle max-w-5xl  w-full">
                        <div className="py-6 px-6">
                          <>
                            <div className="flex items-start justify-between">
                              <div>
                                <h3 className="text-lg font-medium text-gray-900">
                                  Replace the file
                                </h3>
                                <p className="mt-1 text-sm text-gray-500">
                                  You can replace images, videos, and text-based
                                  assets.
                                </p>
                              </div>
                              <button
                                onClick={handleCloseReplaceFileModal}
                                className="text-gray-400 hover:text-gray-500"
                              >
                                &#x2715;
                              </button>
                            </div>

                            <div className="mt-6 mb-8 border-2 border-dashed border-gray-300 rounded-lg py-24 px-4 text-center">
                              <div className="space-y-1 text-center">
                                <svg
                                  className="mx-auto h-16 w-12 text-gray-400"
                                  stroke="currentColor"
                                  fill="none"
                                  viewBox="0 0 48 48"
                                >
                                  <path
                                    d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                                    strokeWidth={2}
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  />
                                </svg>
                                <div className="text-sm text-gray-600">
                                  <span>Drag & drop files or </span>
                                  <label
                                    htmlFor="file-upload"
                                    className="text-green-600 cursor-pointer font-medium"
                                  >
                                    click to browse
                                    <input
                                      id="file-upload"
                                      name="file-upload"
                                      type="file"
                                      className="sr-only"
                                      multiple
                                      onChange={(e) => {
                                        const files = e.target.files;
                                        if (files && files.length > 0) {
                                          handleFileReplacement(files[0]);
                                        }
                                      }}
                                    />
                                  </label>
                                </div>
                                <p className="text-xs text-gray-500">
                                  Supports PNG, JPG, MP4, and more (Max 500MB
                                  per file)
                                </p>
                              </div>
                            </div>

                            <div className="mt-6 flex justify-end gap-4">
                              <button
                                onClick={handleCloseReplaceFileModal}
                                className="px-4 py-2 rounded-full text-sm text-gray-700 border border-green-600 bg-white"
                              >
                                Cancel
                              </button>
                              <button
                                disabled={isUploading}
                                onClick={() => {
                                  const file = fileInputRef.current?.files?.[0];
                                  if (file) {
                                    handleReplaceFile(file, props.params.id);
                                  } else {
                                    toast.error("No file selected");
                                  }
                                }}
                                className={`px-4 py-2 rounded-full text-sm text-white ${
                                  isUploading
                                    ? "bg-gray-300 cursor-not-allowed"
                                    : "bg-green-600 hover:bg-green-700"
                                }`}
                              >
                                {isUploading ? (
                                  <div className="flex items-center justify-center gap-3">
                                    <BiLoader className="animate-spin" />
                                    <span>Replacing...</span>
                                  </div>
                                ) : (
                                  <span>Replace File</span>
                                )}
                              </button>
                            </div>
                          </>
                        </div>
                      </div>
                    </Transition.Child>
                  </div>
                </Dialog>
              </Transition.Root>

              <button
                type="button"
                onClick={() => setShareOpen(true)}
                className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              >
                Share
              </button>
            </div>
          </div>
        </div>
        {/* Rename Modal */}
        <Transition appear show={renameOpen} as={Fragment}>
          <Dialog as="div" className="relative z-50" onClose={setRenameOpen}>
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0"
              enterTo="opacity-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100"
              leaveTo="opacity-0"
            >
              <div className="fixed inset-0 bg-black bg-opacity-25" />
            </Transition.Child>

            <div className="fixed inset-0 overflow-y-auto">
              <div className="flex min-h-full items-center justify-center p-4 text-center">
                <Transition.Child
                  as={Fragment}
                  enter="ease-out duration-300"
                  enterFrom="opacity-0 scale-95"
                  enterTo="opacity-100 scale-100"
                  leave="ease-in duration-200"
                  leaveFrom="opacity-100 scale-100"
                  leaveTo="opacity-0 scale-95"
                >
                  <Dialog.Panel className="w-full max-w-4xl transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl transition-all">
                    <Dialog.Title
                      as="h3"
                      className="text-lg font-medium leading-6 text-gray-900"
                    >
                      Rename
                    </Dialog.Title>
                    <div className="my-4">
                      <label className="block text-sm font-medium text-gray-700">
                        Display name
                      </label>
                      <input
                        type="text"
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm"
                      />
                    </div>
                    <div className="mt-4 flex justify-end space-x-2">
                      <button
                        type="button"
                        className="inline-flex justify-center rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                        onClick={() => setRenameOpen(false)}
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        className="inline-flex justify-center rounded-md border border-transparent bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700"
                        onClick={() => handleRenameSubmit()}
                      >
                        Save
                      </button>
                    </div>
                  </Dialog.Panel>
                </Transition.Child>
              </div>
            </div>
          </Dialog>
        </Transition>

        <VersionHistoryModal
          open={versionOpen}
          setOpen={setVersionOpen}
          versionHistory={versionHistory}
        />

        {/* Share Modal */}
        <ShareFileModal
          shareOpen={shareOpen}
          id={props.params.id}
          setShareOpen={setShareOpen}
        />
      </div>
    );
  };

  return (
    <MediaLibraryContextProvider>
      <>
        <div className="h-screen flex">
          {/* Narrow sidebar */}
          <div className="hidden w-28 bg-gray-100 overflow-y-auto md:block">
            <div className="w-full py-6 flex flex-col items-center">
              <div className="flex-shrink-0 flex items-center">
                <Link
                  href="/dashboard/media"
                  className="text-white text-2xl font-bold"
                >
                  <XIcon
                    className="h-8 w-8 text-green-500"
                    aria-hidden="true"
                  />
                </Link>
              </div>
              <div className="flex-1 mt-6 w-full px-2 space-y-1">
                {sidebarNavigation.map((item) => (
                  <button
                    key={item.name}
                    onClick={() => setSelectedTab(item.name)}
                    className={classNames(
                      selectedTab === item.name
                        ? "bg-white text-green-800"
                        : "text-gray-800",
                      "group w-full p-3 rounded-md flex flex-col items-center text-xs font-medium"
                    )}
                  >
                    <item.icon
                      className={classNames(
                        selectedTab === item.name
                          ? "text-green-600"
                          : "text-gray-500",
                        "h-6 w-6"
                      )}
                      aria-hidden="true"
                    />
                    <span className="mt-2">{item.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Mobile menu */}
          <Transition.Root show={mobileMenuOpen} as={Fragment}>
            <Dialog as="div" className="md:hidden" onClose={setMobileMenuOpen}>
              <div className="fixed inset-0 z-40 flex">
                <Transition.Child
                  as={Fragment}
                  enter="transition-opacity ease-linear duration-300"
                  enterFrom="opacity-0"
                  enterTo="opacity-100"
                  leave="transition-opacity ease-linear duration-300"
                  leaveFrom="opacity-100"
                  leaveTo="opacity-0"
                >
                  <div className="fixed inset-0 bg-gray-600 bg-opacity-75" />
                </Transition.Child>
                <Transition.Child
                  as={Fragment}
                  enter="transition ease-in-out duration-300 transform"
                  enterFrom="-translate-x-full"
                  enterTo="translate-x-0"
                  leave="transition ease-in-out duration-300 transform"
                  leaveFrom="translate-x-0"
                  leaveTo="-translate-x-full"
                >
                  <div className="relative max-w-xs w-full bg-green-700 pt-5 pb-4 flex-1 flex flex-col">
                    <div className="absolute top-1 right-0 -mr-14 p-1">
                      <button
                        type="button"
                        className="h-12 w-12 rounded-full flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-white"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        <XIcon
                          className="h-6 w-6 text-white"
                          aria-hidden="true"
                        />
                        <span className="sr-only">Close sidebar</span>
                      </button>
                    </div>
                    <div className="flex-shrink-0 px-4 flex items-center">
                      <img
                        className="h-8 w-auto"
                        src="https://tailwindui.com/img/logos/workflow-mark.svg?color=white"
                        alt="Workflow"
                      />
                    </div>
                    <div className="mt-5 flex-1 h-0 px-2 overflow-y-auto">
                      <nav className="h-full flex flex-col">
                        <div className="space-y-1">
                          {sidebarNavigation.map((item) => (
                            <button
                              key={item.name}
                              onClick={() => {
                                setSelectedTab(item.name);
                                setMobileMenuOpen(false);
                              }}
                              className={classNames(
                                selectedTab === item.name
                                  ? "bg-green-700 text-white"
                                  : "text-green-100 hover:bg-green-700 hover:text-white",
                                "group py-2 px-3 rounded-md flex items-center text-sm font-medium w-full"
                              )}
                            >
                              <item.icon
                                className={classNames(
                                  selectedTab === item.name
                                    ? "text-white"
                                    : "text-green-300 group-hover:text-white",
                                  "mr-3 h-6 w-6"
                                )}
                                aria-hidden="true"
                              />
                              <span>{item.name}</span>
                            </button>
                          ))}
                        </div>
                      </nav>
                    </div>
                  </div>
                </Transition.Child>
                <div className="flex-shrink-0 w-14" aria-hidden="true" />
              </div>
            </Dialog>
          </Transition.Root>

          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Main content */}
            <div className="grid grid-cols-1 lg:grid-cols-4 lg:grid-flow-col lg:gap-4 h-full">
              <div className="lg:col-span-1 lg:row-span-2 bg-white border-r border-gray-200 overflow-y-auto">
                {optionalContent()}
              </div>
              <div className="col-span-8 h-screen w-full p-6">
                {renderContent(selectedTab)}
              </div>
            </div>
          </div>
        </div>
        <UploadCustomizeModal
          cmsId={props.params.id}
          isOpen={openModal}
          onClose={() => setOpenModal(false)}
          systemMetadata={systemMetadata}
          onMetadataCreated={refreshMedia}
        />
      </>
    </MediaLibraryContextProvider>
  );
}

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return (
    <CommentContextProvider>
      <MediaLibraryContextProvider>
        <PageContent params={{ id }} />
      </MediaLibraryContextProvider>
    </CommentContextProvider>
  );
}
