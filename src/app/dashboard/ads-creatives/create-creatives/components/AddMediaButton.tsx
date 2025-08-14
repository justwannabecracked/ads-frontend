"use client";

import { useState } from "react";
import { AiOutlinePlus } from "react-icons/ai";

type ButtonType = {
  onClick: (format?: string) => void; // Modified to accept a format parameter
};

const AddMediaButton = ({ onClick }: ButtonType) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // Toggle dropdown visibility when the button is clicked
  const handleButtonClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    setIsDropdownOpen((prev) => !prev);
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
        className="w-full p-2 mt-2 text-gray-600 border border-dashed border-gray-300 rounded-md flex items-center justify-center gap-2 hover:bg-gray-50"
      >
        <AiOutlinePlus /> Add media
      </button>

      {isDropdownOpen && (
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

export default AddMediaButton;