import { useState } from "react";
import { ChevronRightIcon, ChevronLeftIcon } from "@heroicons/react/outline";
import { RiSoundModuleLine } from "react-icons/ri";
import { CalendarIcon } from "@heroicons/react/outline";

type SectionKey =
  | "Campaign Name"
  | "Ad Platform"
  | "Upload Date"
  | "Performance Metrics"
  | "Usage Status";

type Props = {
  onFilterChange: (
    section: SectionKey,
    option: string,
    checked: boolean
  ) => void;
  onOpenCustomRange?: () => void; // optional callback when "Custom range" is clicked
};

const UploadDropdownPopover = ({
  onFilterChange,
  onOpenCustomRange,
}: Props) => {
  const [showMainPopover, setShowMainPopover] = useState(false);
  const [activeSection, setActiveSection] = useState<SectionKey | null>(null);
  const [selectedUploadDate, setSelectedUploadDate] = useState<string>("");
  const [selectedValues, setSelectedValues] = useState<
    Record<string, string[]>
  >({});

  const sections: Record<SectionKey, string[]> = {
    "Campaign Name": ["Black Friday 2025", "Spring Collection"],
    "Ad Platform": ["Meta", "Google", "TikTok", "Snapchat"],
    "Upload Date": ["Recent first", "Oldest first", "Custom range"],
    "Performance Metrics": ["CTR > 2%", "Engagement Rate > 5%", "ROI > 3x"],
    "Usage Status": ["Used in Campaign", "Not Used Yet", "Archived"],
  };

  return (
    <div className="relative  inline-block">
      {/* Toggle Button */}
      <button
        onClick={() => setShowMainPopover(!showMainPopover)}
        className="inline-flex items-center px-3 py-2 border rounded shadow-sm bg-white"
      >
        <RiSoundModuleLine size={24} />
      </button>

      {showMainPopover && (
        <div className="absolute mt-2 inline-flex items-start z-50">
          <div className="w-64 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 p-3 space-y-2">
            {Object.keys(sections).map((section) => (
              <button
                key={section}
                onClick={() => setActiveSection(section as SectionKey)}
                className={`w-full flex justify-between items-center px-2 py-2 rounded text-sm ${
                  activeSection === section
                    ? "bg-gray-100 font-medium"
                    : "hover:bg-gray-100"
                }`}
              >
                <span>{section}</span>
                <ChevronRightIcon className="h-5 w-5 text-gray-500" />
              </button>
            ))}
          </div>

          {activeSection && (
            <div className="ml-2 w-64 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 p-3 inline-block">
              <div className="flex items-center justify-between mb-2">
                <button
                  onClick={() => setActiveSection(null)}
                  className="flex items-center text-sm text-gray-700 hover:text-black"
                >
                  <ChevronLeftIcon className="h-4 w-4 mr-1" />
                  Back
                </button>
              </div>

              <div className="space-y-2">
                {activeSection === "Upload Date" ? (
                  <>
                    {["Recent first", "Oldest first"].map((option) => (
                      <label
                        key={option}
                        className="flex items-center space-x-2 text-sm"
                      >
                        <input
                          type="radio"
                          name="uploadDate"
                          value={option}
                          checked={selectedUploadDate === option}
                          onChange={() => {
                            setSelectedUploadDate(option);
                            onFilterChange(activeSection, option, true);
                          }}
                          className="form-radio text-blue-600"
                        />
                        <span>{option}</span>
                      </label>
                    ))}

                    {selectedUploadDate === "Custom range" ? (
                      <div className="space-y-2">
                        <div className="flex flex-col space-y-1 text-sm">
                          <label className="text-gray-600">From:</label>
                          <input
                            type="date"
                            className="border border-gray-300 rounded px-2 py-1 text-sm"
                            onChange={(e) =>
                              onFilterChange(
                                "Upload Date",
                                `From: ${e.target.value}`,
                                true
                              )
                            }
                          />
                        </div>
                        <div className="flex flex-col space-y-1 text-sm">
                          <label className="text-gray-600">To:</label>
                          <input
                            type="date"
                            className="border border-gray-300 rounded px-2 py-1 text-sm"
                            onChange={(e) =>
                              onFilterChange(
                                "Upload Date",
                                `To: ${e.target.value}`,
                                true
                              )
                            }
                          />
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => {
                          setSelectedUploadDate("Custom range");
                          onFilterChange("Upload Date", "Custom range", true);
                        }}
                        className="flex items-center space-x-2 text-sm text-gray-700 hover:text-black mt-2"
                      >
                        <CalendarIcon className="h-4 w-4 text-gray-500" />
                        <span>Custom range</span>
                      </button>
                    )}
                  </>
                ) : (
                  sections[activeSection].map((option) => (
                    <label
                      key={option}
                      className="flex items-center space-x-2 text-sm"
                    >
                      <input
                        type="checkbox"
                        className="form-checkbox"
                        onChange={(e) => {
                          const current = selectedValues[activeSection] || [];
                          const updated = e.target.checked
                            ? [...current, option]
                            : current.filter((v) => v !== option);

                          setSelectedValues({
                            ...selectedValues,
                            [activeSection]: updated,
                          });

                          onFilterChange(
                            activeSection,
                            option,
                            e.target.checked
                          );
                        }}
                      />
                      <span>{option}</span>
                    </label>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default UploadDropdownPopover;
