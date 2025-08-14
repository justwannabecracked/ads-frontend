
type PaginationProp = {
    totalPages: number,
    handlePageChange: (num: number) => void;
    currentPage: number
}
const Pagination = ({ totalPages, currentPage, handlePageChange }: PaginationProp) => {

    
    // Generate page numbers for display (dynamic sliding window)
    const getPageNumbers = () => {
        const pages = []
        const maxPagesToShow = 3 // Show 3 page numbers at a time (excluding ellipses)

        // Calculate the start and end of the page range to display
        let startPage = Math.max(1, currentPage - Math.floor(maxPagesToShow / 2))
        let endPage = Math.min(totalPages, startPage + maxPagesToShow - 1)

        // Adjust startPage if endPage is at the totalPages
        if (endPage === totalPages) {
            startPage = Math.max(1, endPage - maxPagesToShow + 1)
        }

        // Add an ellipsis at the beginning if startPage is greater than 1
        if (startPage > 1) {
            pages.push(1)
            if (startPage > 2) {
                pages.push("...")
            }
        }

        // Add the range of pages
        for (let i = startPage; i <= endPage; i++) {
            pages.push(i)
        }

        // Add an ellipsis at the end if endPage is less than totalPages
        if (endPage < totalPages) {
            if (endPage < totalPages - 1) {
                pages.push("...")
            }
            pages.push(totalPages)
        }

        return pages
    }


    return (
        <>
            {/* Pagination */}
            {totalPages > 1 && (
                <div className="flex justify-center items-center mt-6 space-x-2">
                    <button
                        onClick={() => handlePageChange(currentPage - 1)}
                        disabled={currentPage === 1}
                        className={`p-2 rounded-md ${currentPage === 1 ? "text-gray-400 bg-gray-200" : "text-gray-300 hover:bg-green-900 primary-800"
                            }`}
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-5 w-5"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M15 19l-7-7 7-7"
                            />
                        </svg>
                    </button>

                    {getPageNumbers().map((page, index) =>
                        page === "..." ? (
                            <span key={index} className="px-3 py-1 text-gray-600">
                                ...
                            </span>
                        ) : (
                            <button
                                key={index}
                                onClick={() => handlePageChange(Number(page))}
                                className={`px-3 py-1 rounded-lg ${currentPage === page
                                        ? "text-gray-500 bg-green-100"
                                        : "text-gray-600 hover:bg-gray-100"
                                    }`}
                            >
                                {page}
                            </button>
                        )
                    )}

                    <button
                        onClick={() => handlePageChange(currentPage + 1)}
                        disabled={currentPage === totalPages}
                        className={`p-2 rounded-md  ${currentPage === totalPages ? "text-gray-300 " : "text-gray-300 hover:bg-green-800 primary-800"
                            }`}
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-5 w-5"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M9 5l7 7-7 7"
                            />
                        </svg>
                    </button>
                </div>
            )}
        </>
    )
}

export default Pagination