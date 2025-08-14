"use client";

import { useState } from "react";

type ButtonType = {
  onClick: (format?: string) => void; // Modified to accept a format parameter
  Icon?: any;
  text: string;
  variant?: "outline" | "default";
  classNames?: string;
  type?: string;
};

const PrimaryButton = ({ onClick, Icon, text, variant, classNames, type }: ButtonType) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // Toggle dropdown visibility when the button is clicked (only for type === "add")
  const handleButtonClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (type === "add") {
      setIsDropdownOpen((prev) => !prev);
    } else {
      onClick(); // Call the original onClick if type is not "add"
    }
  };

  // Handle dropdown option click
  const handleOptionClick = (format: string) => (e: React.MouseEvent<HTMLLIElement>) => {
    setIsDropdownOpen(false); // Close the dropdown
    onClick(format); // Pass the selected format to the onClick handler
  };

  return (
    <div className="relative">
      <button
        onClick={handleButtonClick}
        className={`${
          variant === "outline"
            ? "border-gray-200 border hover:bg-gray-50 text-gray-600"
            : variant === "default"
            ? "bg-teal-700 hover:bg-teal-800 text-white"
            : "bg-teal-700 hover:bg-teal-800 text-white"
        } ${classNames} px-4 py-2.5 flex items-center rounded-full`}
      >
        {Icon && <Icon className="mr-2" />}
        {text}
      </button>

      {/* Dropdown menu (shown only when type === "add" and isDropdownOpen is true) */}
      {type === "add" && isDropdownOpen && (
        <div className="absolute mt-2 w-56 bg-white border border-gray-200 rounded-lg shadow-lg text-left text-sm py-2">
          <ul className="w-[90%] pl-2">
            <li
              onClick={handleOptionClick("single")}
              className="px-2 py-2 rounded-md hover:bg-gray-100 cursor-pointer"
            >
              Single Image/Video
            </li>
            <li
              onClick={handleOptionClick("carousel")}
              className="px-2 py-2 rounded-md hover:bg-gray-100 cursor-pointer"
            >
              Carousel
            </li>
            <li
              onClick={handleOptionClick("flexible")}
              className="px-2 py-2 rounded-md hover:bg-gray-100 cursor-pointer"
            >
              Flexible
            </li>
          </ul>
        </div>
      )}
    </div>
  );
};

export default PrimaryButton;