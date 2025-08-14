import { useState } from "react";
import { Menu } from "@headlessui/react";
import { BsFunnel } from "react-icons/bs";
import { FaSortDown, FaSortUp, FaChevronRight } from "react-icons/fa";

const ModalFilters = () => {
    const [filters, setFilters] = useState({
        campaignName: "",
        adPlatform: "",
        fileType: "",
        uploadDate: "",
        approvalStatus: "",
        performanceMetrics: "",
        versionHistory: "",
    });

    const [openSubMenu, setOpenSubMenu] = useState<string | null>(null);

    const handleFilterChange = (key: keyof typeof filters, value: string) => {
        setFilters((prev) => ({ ...prev, [key]: value }));
    };

    const toggleSubMenu = (menu: string) => {
        setOpenSubMenu((prev) => (prev === menu ? null : menu));
    };

    return (
        <div className="relative">
            <Menu>
                {({ open }) => (
                    <div>
                        <Menu.Button className="p-2 hover:bg-gray-100 rounded flex items-center">
                            <BsFunnel className="h-5 w-5 text-gray-400" />
                            {open ? (
                                <FaSortUp className="w-4 h-4 ml-1" />
                            ) : (
                                <FaSortDown className="w-4 h-4 ml-1" />
                            )}
                        </Menu.Button>
                        <Menu.Items className="absolute top-10 left-0 w-48 bg-white shadow-lg rounded-lg p-4 z-10 mt-2">
                            <div className="relative">
                                <button
                                    onClick={() => toggleSubMenu("campaignName")}
                                    className="w-full flex justify-between items-center text-sm font-medium text-gray-700 py-2"
                                >
                                    Campaign Name
                                    <FaChevronRight
                                        className={`w-4 h-4 transform ${
                                            openSubMenu === "campaignName" ? "rotate-90" : ""
                                        }`}
                                    />
                                </button>
                                {openSubMenu === "campaignName" && (
                                    <div className="absolute left-48 top-0 w-48 bg-white shadow-lg rounded-lg p-4 z-10">
                                        <input
                                            type="text"
                                            className="w-full border border-gray-300 rounded p-1 text-sm"
                                            value={filters.campaignName}
                                            onChange={(e) => handleFilterChange("campaignName", e.target.value)}
                                            placeholder="Enter campaign name"
                                        />
                                    </div>
                                )}
                            </div>
                            <div className="relative">
                                <button
                                    onClick={() => toggleSubMenu("adPlatform")}
                                    className="w-full flex justify-between items-center text-sm font-medium text-gray-700 py-2"
                                >
                                    Ad Platform
                                    <FaChevronRight
                                        className={`w-4 h-4 transform ${
                                            openSubMenu === "adPlatform" ? "rotate-90" : ""
                                        }`}
                                    />
                                </button>
                                {openSubMenu === "adPlatform" && (
                                    <div className="absolute left-48 top-0 w-48 bg-white shadow-lg rounded-lg p-4 z-10">
                                        <select
                                            className="w-full border border-gray-300 rounded p-1 text-sm"
                                            value={filters.adPlatform}
                                            onChange={(e) => handleFilterChange("adPlatform", e.target.value)}
                                        >
                                            <option value="">Select platform</option>
                                            <option value="Google">Google</option>
                                            <option value="Facebook">Facebook</option>
                                            <option value="Instagram">Instagram</option>
                                        </select>
                                    </div>
                                )}
                            </div>
                            <div className="relative">
                                <button
                                    onClick={() => toggleSubMenu("fileType")}
                                    className="w-full flex justify-between items-center text-sm font-medium text-gray-700 py-2"
                                >
                                    File Type
                                    <FaChevronRight
                                        className={`w-4 h-4 transform ${
                                            openSubMenu === "fileType" ? "rotate-90" : ""
                                        }`}
                                    />
                                </button>
                                {openSubMenu === "fileType" && (
                                    <div className="absolute left-48 top-0 w-48 bg-white shadow-lg rounded-lg p-4 z-10">
                                        <select
                                            className="w-full border border-gray-300 rounded p-1 text-sm"
                                            value={filters.fileType}
                                            onChange={(e) => handleFilterChange("fileType", e.target.value)}
                                        >
                                            <option value="">Select file type</option>
                                            <option value="PDF">PDF</option>
                                            <option value="JPEG">JPEG</option>
                                            <option value="PNG">PNG</option>
                                        </select>
                                    </div>
                                )}
                            </div>
                            <div className="relative">
                                <button
                                    onClick={() => toggleSubMenu("uploadDate")}
                                    className="w-full flex justify-between items-center text-sm font-medium text-gray-700 py-2"
                                >
                                    Upload Date
                                    <FaChevronRight
                                        className={`w-4 h-4 transform ${
                                            openSubMenu === "uploadDate" ? "rotate-90" : ""
                                        }`}
                                    />
                                </button>
                                {openSubMenu === "uploadDate" && (
                                    <div className="absolute left-48 top-0 w-48 bg-white shadow-lg rounded-lg p-4 z-10">
                                        <input
                                            type="date"
                                            className="w-full border border-gray-300 rounded p-1 text-sm"
                                            value={filters.uploadDate}
                                            onChange={(e) => handleFilterChange("uploadDate", e.target.value)}
                                        />
                                    </div>
                                )}
                            </div>
                            <div className="relative">
                                <button
                                    onClick={() => toggleSubMenu("approvalStatus")}
                                    className="w-full flex justify-between items-center text-sm font-medium text-gray-700 py-2"
                                >
                                    Approval Status
                                    <FaChevronRight
                                        className={`w-4 h-4 transform ${
                                            openSubMenu === "approvalStatus" ? "rotate-90" : ""
                                        }`}
                                    />
                                </button>
                                {openSubMenu === "approvalStatus" && (
                                    <div className="absolute left-48 top-0 w-48 bg-white shadow-lg rounded-lg p-4 z-10">
                                        <select
                                            className="w-full border border-gray-300 rounded p-1 text-sm"
                                            value={filters.approvalStatus}
                                            onChange={(e) => handleFilterChange("approvalStatus", e.target.value)}
                                        >
                                            <option value="">Select status</option>
                                            <option value="Approved">Approved</option>
                                            <option value="Pending">Pending</option>
                                            <option value="Rejected">Rejected</option>
                                        </select>
                                    </div>
                                )}
                            </div>
                            <div className="relative">
                                <button
                                    onClick={() => toggleSubMenu("performanceMetrics")}
                                    className="w-full flex justify-between items-center text-sm font-medium text-gray-700 py-2"
                                >
                                    Performance Metrics
                                    <FaChevronRight
                                        className={`w-4 h-4 transform ${
                                            openSubMenu === "performanceMetrics" ? "rotate-90" : ""
                                        }`}
                                    />
                                </button>
                                {openSubMenu === "performanceMetrics" && (
                                    <div className="absolute left-48 top-0 w-48 bg-white shadow-lg rounded-lg p-4 z-10">
                                        <input
                                            type="text"
                                            className="w-full border border-gray-300 rounded p-1 text-sm"
                                            value={filters.performanceMetrics}
                                            onChange={(e) => handleFilterChange("performanceMetrics", e.target.value)}
                                            placeholder="e.g., >100 clicks"
                                        />
                                    </div>
                                )}
                            </div>
                            <div className="relative">
                                <button
                                    onClick={() => toggleSubMenu("versionHistory")}
                                    className="w-full flex justify-between items-center text-sm font-medium text-gray-700 py-2"
                                >
                                    Version History
                                    <FaChevronRight
                                        className={`w-4 h-4 transform ${
                                            openSubMenu === "versionHistory" ? "rotate-90" : ""
                                        }`}
                                    />
                                </button>
                                {openSubMenu === "versionHistory" && (
                                    <div className="absolute left-48 top-0 w-48 bg-white shadow-lg rounded-lg p-4 z-10">
                                        <select
                                            className="w-full border border-gray-300 rounded p-1 text-sm"
                                            value={filters.versionHistory}
                                            onChange={(e) => handleFilterChange("versionHistory", e.target.value)}
                                        >
                                            <option value="">Select version</option>
                                            <option value="Latest">Latest</option>
                                            <option value="Previous">Previous</option>
                                        </select>
                                    </div>
                                )}
                            </div>
                        </Menu.Items>
                    </div>
                )}
            </Menu>
        </div>
    );
};

export default ModalFilters;