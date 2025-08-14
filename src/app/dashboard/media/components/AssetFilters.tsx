"use client";
import { Menu, Transition } from "@headlessui/react";
import { ChevronDownIcon } from "@heroicons/react/solid";
import { FilterItem } from "../types/filter";
import { Dispatch, SetStateAction } from "react";
import UploadDateFilter from "./upload-date-filter";
import UploadDropdownPopover from "./UploadDropdownPopover";


type Props = {
  onFilterChange: (
    section: string,
    option: string,
    checked: boolean
  ) => void;
  onSetCustomRange?: (from: string, to: string) => void;
};

const AssetFilters = ({
  filters,
  setFilters,
  customDateRange,
  setCustomDateRange,
  onPopoverFilterChange,

}: {
  filters: FilterItem;
  setFilters: Dispatch<SetStateAction<FilterItem>>;
  customDateRange: { from: Date | null; to: Date | null };
  setCustomDateRange: Dispatch<
    SetStateAction<{ from: Date | null; to: Date | null }>
  >;
  onPopoverFilterChange: (
    section: string,
    option: string,
    checked: boolean
  ) => void;
}) => {
  const filterCount = Object.entries(filters).filter(([key, value]) => {
    if (Array.isArray(value)) {
      return value.length > 0;
    }
    return value !== null && value !== "";
  }).length;
  const clearFilters = () => {
    setFilters({
      approvalStatus: "",
      displayName: "",
      displayNames: [],
      adPlatforms: [],
      performanceMetrics: [],
      tag: "",
      sku: "",
      dimensions: "",
      uploadDate: "",
      displayNameFilterType: "",
      tagFilterType: "",
    });
    

    setCustomDateRange({ from: null, to: null });
  };

  return (
    <>
      <div className="flex flex-wrap gap-2 mb-6">
        <Menu as="div" className="relative inline-block text-left">
          <Menu.Button as="div">
            <button className="inline-flex justify-center w-full px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none">
              Approval status
              <ChevronDownIcon
                className="-mr-1 ml-2 h-5 w-5"
                aria-hidden="true"
              />
            </button>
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
            <Menu.Items className="absolute left-0 w-56 mt-2 origin-top-left bg-white divide-y divide-gray-100 rounded-md shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none z-10">
              <div className="px-1 py-1">
                <Menu.Item>
                  {({ active }) => (
                    <button
                      onClick={() =>
                        setFilters({ ...filters, approvalStatus: "approved" })
                      }
                      className={`${
                        active ? "bg-gray-100 text-gray-900" : "text-gray-700"
                      } group flex rounded-md items-center w-full px-2 py-2 text-sm`}
                    >
                      Approved
                    </button>
                  )}
                </Menu.Item>
                <Menu.Item>
                  {({ active }) => (
                    <button
                      onClick={() =>
                        setFilters({ ...filters, approvalStatus: "pending" })
                      }
                      className={`${
                        active ? "bg-gray-100 text-gray-900" : "text-gray-700"
                      } group flex rounded-md items-center w-full px-2 py-2 text-sm`}
                    >
                      Pending
                    </button>
                  )}
                </Menu.Item>
                <Menu.Item>
                  {({ active }) => (
                    <button
                      onClick={() =>
                        setFilters({ ...filters, approvalStatus: "rejected" })
                      }
                      className={`${
                        active ? "bg-gray-100 text-gray-900" : "text-gray-700"
                      } group flex rounded-md items-center w-full px-2 py-2 text-sm`}
                    >
                      Rejected
                    </button>
                  )}
                </Menu.Item>
              </div>
            </Menu.Items>
          </Transition>
        </Menu>

        <Menu as="div" className="relative inline-block text-left">
          <Menu.Button as="div">
            <button className="inline-flex justify-center w-full px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none">
              Display name
              <ChevronDownIcon
                className="-mr-1 ml-2 h-5 w-5"
                aria-hidden="true"
              />
            </button>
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
            <Menu.Items className="absolute left-0 w-56 mt-2 origin-top-left bg-white divide-y divide-gray-100 rounded-md shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none z-10">
              <div className="px-3 py-2">
                <div className="flex items-center space-x-2 mb-2">
                  <label className="flex items-center space-x-1 text-sm text-gray-700">
                    <input
                      type="radio"
                      name="displayNameFilterType"
                      value="startsWith"
                      checked={filters.displayNameFilterType === "startsWith"}
                      onChange={() =>
                        setFilters({
                          ...filters,
                          displayNameFilterType: "startsWith",
                        })
                      }
                      className="h-4 w-4 text-green-600 border-green-300 focus:ring-green-500"
                    />
                    <span>Starts With</span>
                  </label>
                  <label className="flex items-center space-x-1 text-sm text-gray-700">
                    <input
                      type="radio"
                      name="displayNameFilterType"
                      value="equalsTo"
                      checked={filters.displayNameFilterType === "equalsTo"}
                      onChange={() =>
                        setFilters({
                          ...filters,
                          displayNameFilterType: "equalsTo",
                        })
                      }
                      className="h-4 w-4 text-green-600 border-green-300 focus:ring-green-500"
                    />
                    <span>Equals To</span>
                  </label>
                </div>
                <div>
                  <label
                    htmlFor="displayNameFilter"
                    className="block text-xs text-gray-500 mb-1"
                  >
                    Type to Filter
                  </label>
                  <input
                    id="displayNameFilter"
                    type="text"
                    placeholder="Search by name"
                    className="w-full px-2 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-teal-500 focus:border-teal-500"
                    value={filters.displayName}
                    onChange={(e) =>
                      setFilters({ ...filters, displayName: e.target.value })
                    }
                  />
                </div>
              </div>
            </Menu.Items>
          </Transition>
        </Menu>

        <Menu as="div" className="relative inline-block text-left">
          <Menu.Button as="div">
            <button className="inline-flex justify-center w-full px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none">
              Tag
              <ChevronDownIcon
                className="-mr-1 ml-2 h-5 w-5"
                aria-hidden="true"
              />
            </button>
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
            <Menu.Items className="absolute left-0 w-72 mt-2 origin-top-left bg-white divide-y divide-gray-100 rounded-md shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none z-10">
              <div className="px-3 py-2">
                <div className="mb-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Value
                  </label>
                  <select
                    value={filters.tagFilterType}
                    onChange={(e) =>
                      setFilters({
                        ...filters,
                        tagFilterType: e.target.value,
                      })
                    }
                    className="mt-1 block w-full pl-3 pr-10 py-1 border-gray-300 focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm rounded-md border text-xs font-light"
                  >
                    <option value="any" className="">
                      Any Selected Value (OR)
                    </option>
                  </select>
                </div>
                <div className="mt-5">
                  <label
                    htmlFor="tagFilter"
                    className="block text-xs text-gray-500 mb-1"
                  >
                    Type to Filter
                  </label>
                  <input
                    id="tagFilter"
                    type="text"
                    placeholder="Search by tag"
                    className="w-full px-2 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-teal-500 focus:border-teal-500"
                    value={filters.tag}
                    onChange={(e) =>
                      setFilters({ ...filters, tag: e.target.value })
                    }
                  />
                </div>
              </div>
            </Menu.Items>
          </Transition>
        </Menu>

        <Menu as="div" className="relative inline-block text-left">
          <Menu.Button as="div">
            <button className="inline-flex justify-center w-full px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none">
              SKU
              <ChevronDownIcon
                className="-mr-1 ml-2 h-5 w-5"
                aria-hidden="true"
              />
            </button>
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
            <Menu.Items className="absolute left-0 w-56 mt-2 origin-top-left bg-white divide-y divide-gray-100 rounded-md shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none z-10">
              <div className="px-3 py-2">
                <div className="flex items-center space-x-2 mb-2">
                  <label className="flex items-center space-x-1 text-sm text-gray-700">
                    <input
                      type="radio"
                      name="displayNameFilterType"
                      value="startsWith"
                      checked={filters.displayNameFilterType === "startsWith"}
                      onChange={() =>
                        setFilters({
                          ...filters,
                          displayNameFilterType: "startsWith",
                        })
                      }
                      className="h-4 w-4 text-green-600 border-green-300 focus:ring-green-500"
                    />
                    <span>Starts With</span>
                  </label>
                  <label className="flex items-center space-x-1 text-sm text-gray-700">
                    <input
                      type="radio"
                      name="displayNameFilterType"
                      value="equalsTo"
                      checked={filters.displayNameFilterType === "equalsTo"}
                      onChange={() =>
                        setFilters({
                          ...filters,
                          displayNameFilterType: "equalsTo",
                        })
                      }
                      className="h-4 w-4 text-green-600 border-green-300 focus:ring-green-500"
                    />
                    <span>Equals To</span>
                  </label>
                </div>
                <div>
                  <label
                    htmlFor="displayNameFilter"
                    className="block text-xs text-gray-500 mb-1"
                  >
                    Type to Filter
                  </label>
                  <input
                    id="sku"
                    type="text"
                    placeholder="Search by SKU"
                    className="w-full px-2 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-teal-500 focus:border-teal-500"
                    value={filters.sku}
                    onChange={(e) =>
                      setFilters({ ...filters, sku: e.target.value })
                    }
                  />
                </div>
              </div>
            </Menu.Items>
          </Transition>
        </Menu>

        <Menu as="div" className="relative inline-block text-left">
          <Menu.Button as="div">
            <button className="inline-flex justify-center w-full px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none">
              Dimensions
              <ChevronDownIcon
                className="-mr-1 ml-2 h-5 w-5"
                aria-hidden="true"
              />
            </button>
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
            <Menu.Items className="absolute lgleft-0 -left-16 w-64 mt-2 origin-top-left bg-white divide-y divide-gray-100 rounded-md shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none z-10 overflow-y-auto max-h-[200px] scrollbar-hide">
              <div className="px-1 py-1">
                <Menu.Item>
                  {({ active }) => (
                    <button
                      onClick={() =>
                        setFilters({ ...filters, dimensions: "Large" })
                      }
                      className={`${
                        active ? "bg-gray-100 text-gray-900" : "text-gray-700"
                      } group flex rounded-md items-center w-full px-2 py-2 text-sm`}
                    >
                      9:16
                    </button>
                  )}
                </Menu.Item>
                <Menu.Item>
                  {({ active }) => (
                    <button
                      onClick={() =>
                        setFilters({ ...filters, dimensions: "Large" })
                      }
                      className={`${
                        active ? "bg-gray-100 text-gray-900" : "text-gray-700"
                      } group flex rounded-md items-center w-full px-2 py-2 text-sm`}
                    >
                      post / story
                    </button>
                  )}
                </Menu.Item>
                <Menu.Item>
                  {({ active }) => (
                    <button
                      onClick={() =>
                        setFilters({ ...filters, dimensions: "Large" })
                      }
                      className={`${
                        active ? "bg-gray-100 text-gray-900" : "text-gray-700"
                      } group flex rounded-md items-center w-full px-2 py-2 text-sm`}
                    >
                      feed / story
                    </button>
                  )}
                </Menu.Item>
                <Menu.Item>
                  {({ active }) => (
                    <button
                      onClick={() =>
                        setFilters({ ...filters, dimensions: "Large" })
                      }
                      className={`${
                        active ? "bg-gray-100 text-gray-900" : "text-gray-700"
                      } group flex rounded-md items-center w-full px-2 py-2 text-sm`}
                    >
                      1x1 / 9x16
                    </button>
                  )}
                </Menu.Item>
                <Menu.Item>
                  {({ active }) => (
                    <button
                      onClick={() =>
                        setFilters({ ...filters, dimensions: "Large" })
                      }
                      className={`${
                        active ? "bg-gray-100 text-gray-900" : "text-gray-700"
                      } group flex rounded-md items-center w-full px-2 py-2 text-sm`}
                    >
                      4x5 / 9x16
                    </button>
                  )}
                </Menu.Item>
                <Menu.Item>
                  {({ active }) => (
                    <button
                      onClick={() =>
                        setFilters({ ...filters, dimensions: "Small" })
                      }
                      className={`${
                        active ? "bg-gray-100 text-gray-900" : "text-gray-700"
                      } group flex rounded-md items-center w-full px-2 py-2 text-sm`}
                    >
                      Small (under 100KB)
                    </button>
                  )}
                </Menu.Item>
                <Menu.Item>
                  {({ active }) => (
                    <button
                      onClick={() =>
                        setFilters({ ...filters, dimensions: "Medium" })
                      }
                      className={`${
                        active ? "bg-gray-100 text-gray-900" : "text-gray-700"
                      } group flex rounded-md items-center w-full px-2 py-2 text-sm`}
                    >
                      Medium (100KB - 500KB)
                    </button>
                  )}
                </Menu.Item>
                <Menu.Item>
                  {({ active }) => (
                    <button
                      onClick={() =>
                        setFilters({ ...filters, dimensions: "Large" })
                      }
                      className={`${
                        active ? "bg-gray-100 text-gray-900" : "text-gray-700"
                      } group flex rounded-md items-center w-full px-2 py-2 text-sm`}
                    >
                      Large (over 500KB)
                    </button>
                  )}
                </Menu.Item>
              </div>
            </Menu.Items>
          </Transition>
        </Menu>

        <Menu as="div" className="relative inline-block text-left">
          <UploadDateFilter
            uploadDate={filters.uploadDate}
            customDateRange={customDateRange}
            onChange={(value, customRange) => {
              setFilters({ ...filters, uploadDate: value });
              if (customRange) {
                setCustomDateRange(customRange);
              }
            }}
          />
        </Menu>

        <UploadDropdownPopover onFilterChange={onPopoverFilterChange} />

        <button
          type="button"
          className="inline-flex items-center px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none"
          onClick={clearFilters}
        >
          Clear filter
        </button>
      </div>

      {filterCount > 0 && (
        <div className="mb-4 flex items-center gap-2">
          <span className="text-sm text-gray-500">Active filters:</span>
          {filters.approvalStatus && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
              Status: {filters.approvalStatus}
              <button
                onClick={() => setFilters({ ...filters, approvalStatus: "" })}
                className="ml-1 text-gray-500 hover:text-gray-700"
              >
                ×
              </button>
            </span>
          )}
          {filters.displayName && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
              Name: {filters.displayName}
              <button
                onClick={() => setFilters({ ...filters, displayName: "" })}
                className="ml-1 text-gray-500 hover:text-gray-700"
              >
                ×
              </button>
            </span>
          )}
          {filters.tag && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
              Tag: {filters.tag}
              <button
                onClick={() => setFilters({ ...filters, tag: "" })}
                className="ml-1 text-gray-500 hover:text-gray-700"
              >
                ×
              </button>
            </span>
          )}
          {filters.sku && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
              SKU: {filters.sku}
              <button
                onClick={() => setFilters({ ...filters, sku: "" })}
                className="ml-1 text-gray-500 hover:text-gray-700"
              >
                ×
              </button>
            </span>
          )}
          {filters.dimensions && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
              Size: {filters.dimensions}
              <button
                onClick={() => setFilters({ ...filters, dimensions: "" })}
                className="ml-1 text-gray-500 hover:text-gray-700"
              >
                ×
              </button>
            </span>
          )}
          {filters.uploadDate && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
              Date:{" "}
              {filters.uploadDate === "Custom"
                ? `${customDateRange.from?.toLocaleDateString() || "N/A"} - ${
                    customDateRange.to?.toLocaleDateString() || "N/A"
                  }`
                : filters.uploadDate}
              <button
                onClick={() => {
                  setFilters({ ...filters, uploadDate: "" });
                  setCustomDateRange({ from: null, to: null });
                }}
                className="ml-1 text-gray-500 hover:text-gray-700"
              >
                ×
              </button>
            </span>
          )}
          {filters.displayNames?.map((name) => (
            <span
              key={name}
              className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800"
            >
              Campaign: {name}
              <button
                onClick={() =>
                  setFilters((prev) => ({
                    ...prev,
                    displayNames:
                      prev.displayNames?.filter((n) => n !== name) || [],
                  }))
                }
                className="ml-1 text-gray-500 hover:text-gray-700"
              >
                ×
              </button>
            </span>
          ))}

          {filters.adPlatforms?.map((platform) => (
            <span
              key={platform}
              className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800"
            >
              Platform: {platform}
              <button
                onClick={() =>
                  setFilters((prev) => ({
                    ...prev,
                    adPlatforms:
                      prev.adPlatforms?.filter((p) => p !== platform) || [],
                  }))
                }
                className="ml-1 text-gray-500 hover:text-gray-700"
              >
                ×
              </button>
            </span>
          ))}

          {filters.performanceMetrics?.map((metric) => (
            <span
              key={metric}
              className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800"
            >
              Metric: {metric}
              <button
                onClick={() =>
                  setFilters((prev) => ({
                    ...prev,
                    performanceMetrics:
                      prev.performanceMetrics?.filter((m) => m !== metric) ||
                      [],
                  }))
                }
                className="ml-1 text-gray-500 hover:text-gray-700"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}
    </>
  );
};

export default AssetFilters;
