"use client";
import { Menu, Transition } from "@headlessui/react";
import React, { useState } from "react";
import { IoEllipsisVertical, IoFolderOutline } from "react-icons/io5";
import DeleteModal from "./components/deleteModal";
import EditModal from "./components/editModal";
import { useRouter } from "next/navigation";

const Folder = ({
  name,
  id,
  reference,
  onChange,
}: {
  name: string;
  id: number;
  reference: string;
  onChange: () => void;
}) => {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [itemId, setItemId] = useState("");

  const handleDeleteCollection = (id: string) => {
    setItemId(id);
    setIsOpen(true);
  };

  const handleEditCollection = (id: string) => {
    setItemId(id);
    setIsEditOpen(true);
  };

  return (
    <>
      <div className="flex items-center justify-between lg:p-4 p-3 bg-gray-50 rounded-xl mb-3">
        <div className="flex items-center text-green-900">
          <IoFolderOutline className="text-green-900 mr-2" size={24} />
          <span
            className="text-sm cursor-pointer"
            onClick={() =>
              router.push(
                `/dashboard/media/collection/${encodeURIComponent(
                  name
                )}?ref=${reference}&id=${id}`
              )
            }
          >
            {name}
          </span>
        </div>
        <Menu as="div" className="relative">
          <Menu.Button className="focus:outline-none">
            <IoEllipsisVertical className="text-green-800" size={20} />
          </Menu.Button>
          <Transition
            as={React.Fragment}
            enter="transition ease-out duration-100"
            enterFrom="transform opacity-0 scale-95"
            enterTo="transform opacity-100 scale-100"
            leave="transition ease-in duration-75"
            leaveFrom="transform opacity-100 scale-100"
            leaveTo="transform opacity-0 scale-95"
          >
            <Menu.Items className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg z-10">
              <div className="py-1">
                <Menu.Item>
                  {({ active }) => (
                    <button
                      onClick={() => handleEditCollection(id.toString())}
                      className={`${
                        active ? "bg-gray-100" : ""
                      } block w-full text-left px-4 py-2 text-sm text-green-800`}
                    >
                      Rename
                    </button>
                  )}
                </Menu.Item>
                <Menu.Item>
                  {({ active }) => (
                    <button
                      onClick={() => handleDeleteCollection(id.toString())}
                      className={`${
                        active ? "bg-gray-100" : ""
                      } block w-full text-left px-4 py-2 text-sm text-green-800`}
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
      <DeleteModal
        itemId={itemId}
        isOpen={isOpen}
        setIsOpen={setIsOpen}
        onChange={onChange}
      />
      <EditModal
        name={name}
        itemId={itemId}
        isEditOpen={isEditOpen}
        setIsEditOpen={setIsEditOpen}
        onChange={onChange}
      />
    </>
  );
};

export default Folder;
