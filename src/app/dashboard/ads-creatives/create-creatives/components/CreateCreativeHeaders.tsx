import { PencilIcon } from "@heroicons/react/solid";
import { FaChevronLeft, FaEdit, FaEllipsisH, FaEllipsisV, FaRedo } from "react-icons/fa";
import { LuPencil } from "react-icons/lu";
import cloud from "../../../../../../public/images/cloud-change.png"
import Image from "next/image";

const CreateCreativeHeaders = () => {
    
    return (
        <div className="bg-white border-b border-gray-200 py-5 px-10">
          <div className="flex items-center justify-between mx-auto -mt-2">
              <button className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 border border-gray-100 shadow-sm rounded-xl">
                <FaChevronLeft className="w-4 h-4" />
                Go back
              </button>
            <div className="flex items-center gap-2">
                <h1 className="text-base font-medium">New Creative Kit</h1>
               <span className="flex items-center"> <LuPencil  className="w-4 h-4 text-gray-080" /><span className="-ml-2 font-light">_</span></span>
              </div>
            <div className="flex items-center gap-2">
              <button className="p-2 text-gray-500 hover:bg-gray-100 rounded-md">
                <Image src={cloud} alt="cloud-change" className="w-5 h-5" width={200} height={200} />
              </button>
              <button className="p-2 text-gray-500 hover:bg-gray-100 rounded-md shadow-sm border border-gray-100">
                <FaEllipsisV className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
    )
}


export default CreateCreativeHeaders;