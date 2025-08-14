import { Fragment, useState, useEffect } from "react";
import { Dialog, Transition, Menu } from "@headlessui/react";
import { XIcon, ChevronDownIcon } from "@heroicons/react/solid";
import { useCommentState } from "@/api/context/CommentContext";

const ShareModal = ({
  id,
  shareOpen,
  setShareOpen,
}: {
  shareOpen: boolean;
  id: string;
  setShareOpen: (open: boolean) => void;
}) => {
  const [email, setEmail] = useState("");

  const [users, setUsers] = useState<{ id: number; name: string }[]>([]);
  const [selectedUserIds, setSelectedUserIds] = useState<number[]>([]);

  const { shareFile, getAllUsers } = useCommentState();

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await getAllUsers();
        const formatted = res.map((entry: any) => ({
          id: entry.user.id,
          name: `${entry.user.firstName} ${entry.user.lastName}`,
        }));
        setUsers(formatted);
      } catch (err) {
        console.log("Error fetching users", err);
      }
    };

    if (shareOpen) {
      fetchUsers();
    }
  }, [shareOpen]);

  return (
    <Transition appear show={shareOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={setShareOpen}>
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
              <Dialog.Panel className="w-full max-w-4xl h-[400px] overflow-y-auto transform overflow-hidden rounded-2xl bg-white px-6 py-6 text-left align-middle shadow-xl transition-all relative">
                <button
                  onClick={() => setShareOpen(false)}
                  className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
                >
                  <XIcon className="h-5 w-5" />
                </button>
                <Dialog.Title
                  as="h3"
                  className="text-lg font-medium text-gray-900"
                >
                  Share the file
                </Dialog.Title>

                <div className="mt-4 space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email
                    </label>
                    <input
                      type="email"
                      placeholder="Enter the email address"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500"
                    />
                  </div>

                  <div className="text-center text-gray-400 text-sm">OR</div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Select Specific Users
                    </label>
                    <div className="max-h-40 overflow-y-auto border border-gray-200 rounded-md p-2">
                      {users.map((user) => (
                        <label
                          key={user.id}
                          className="flex items-center space-x-2 py-1"
                        >
                          <input
                            type="checkbox"
                            checked={selectedUserIds.includes(user.id)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedUserIds((prev) => [
                                  ...prev,
                                  user.id,
                                ]);
                              } else {
                                setSelectedUserIds((prev) =>
                                  prev.filter((id) => id !== user.id)
                                );
                              }
                            }}
                          />
                          <span className="text-sm text-gray-700">
                            {user.name}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex justify-end gap-2">
                  <button
                    type="button"
                    className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                    onClick={() => setShareOpen(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className={`px-4 py-2 rounded-md text-sm font-medium text-white bg-green-600 hover:bg-green-700`}
                    onClick={() => {
                      shareFile({
                        cmsId: id,
                        emails: email ? [email] : [],
                        userIds: selectedUserIds,
                      });
                      setShareOpen(false);
                    }}
                  >
                    Send
                  </button>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};

export default ShareModal;
