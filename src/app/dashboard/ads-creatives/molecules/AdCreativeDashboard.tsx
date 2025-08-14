"use client"

import { useState, useEffect } from "react"
import { Header } from "../components/header"
import { StatsCard } from "../components/stats-card"
import { Sidebar } from "../components/sidebar"
import { FilterBar } from "../components/filter-bar"
import { Tabs } from "../components/tabs"
import { EmptyState } from "../components/empty-state"
import { CreativeCard } from "../components/creative-card"
import { parse, isWithinInterval, subDays } from "date-fns"
import Pagination from "../components/pagination"
import { creative, CreativeKit as Prop, mockCreatives, mockCreativeKits } from "../data/creative"
import { ChevronDoubleLeftIcon, ChevronDoubleRightIcon } from "@heroicons/react/solid"
import { CreativeKitCard } from "../components/creative-kits-card"
import { useRouter } from "next/navigation"

export default function AdCreativeDashboard() {
  const router = useRouter()
  const [showCreatives, setShowCreatives] = useState(true)
  const [creativeKits, setCreativeKits] = useState<Prop[]>(mockCreativeKits)
  const [creatives, setCreatives] = useState<creative[]>([])
  const [activeTab, setActiveTab] = useState("all")
  const [activeSidebar, setActiveSidebar] = useState("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc")
  const [viewPerPage, setViewPerPage] = useState(8)
  const [minimumSpent, setMinimumSpent] = useState<number | string>("")
  const [dateRange, setDateRange] = useState({
    startDate: subDays(new Date(), 7),
    endDate: new Date(),
  })
  const [currentPage, setCurrentPage] = useState(1)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)


  const handleDateRangeChange = (startDate: Date, endDate: Date) => {
    setDateRange({ startDate, endDate })
  }

  const toggleCreatives = () => {
   router.push("ads-creatives/create-creatives")
  }

  useEffect(() => {
    setCreatives(showCreatives ? mockCreatives : [])
  }, [showCreatives])

  const filteredCreatives = creatives.filter((creative) => {
    if (activeTab === "active" && creative.status !== "active") return false
    if (activeTab === "inactive" && creative.status !== "inactive") return false

    if (activeSidebar === "active" && creative.status !== "active") return false
    if (activeSidebar === "inactive" && creative.status !== "inactive") return false
    if (activeSidebar === "drafts" && creative.status !== "draft") return false
    if (activeSidebar === "archived" && creative.status !== "archived") return false
    if (activeSidebar === "new" && creative.status !== "new") return false

    if (searchQuery && !creative.title.toLowerCase().includes(searchQuery.toLowerCase())) return false

    if (dateRange.startDate && dateRange.endDate) {
      try {
        const createdDate = parse(creative.created, "dd MMM yyyy", new Date())
        if (isNaN(createdDate.getTime())) return false
        if (!isWithinInterval(createdDate, { start: dateRange.startDate, end: dateRange.endDate })) return false
      } catch {
        return false
      }
    }

    if (minimumSpent !== "" && creative.amountSpent < parseFloat(minimumSpent.toString())) return false

    return true
  })

 
  const filteredCreativeKits = creativeKits.filter((kit) => {
    if (!kit) {
      console.warn("Encountered undefined kit in creativeKits")
      return false
    }

    if (searchQuery && !kit.name?.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false
    }

    if (dateRange.startDate && dateRange.endDate && kit.createdDate) {
      try {
        const createdDate = parse(kit.createdDate, "d MMM yyyy", new Date())
        if (isNaN(createdDate.getTime())) {
          console.warn(`Invalid date format for kit ${kit.id}: ${kit.createdDate}`)
          return false
        }
        if (!isWithinInterval(createdDate, { start: dateRange.startDate, end: dateRange.endDate })) return false
      } catch (error) {
        console.log(`Error parsing date for kit ${kit.id}:`, error)
        return false
      }
    }

    if (minimumSpent !== "" && (kit.spend ?? 0) < parseFloat(minimumSpent.toString())) {
      return false
    }

    return true
  })

  const isCreativeKitsView =  activeSidebar === "kit"


  console.log("isCreativeKitsView", isCreativeKitsView)

  const allCount = filteredCreatives.length
  const activeCount = filteredCreatives.filter((c) => c.status === "active").length
  const inactiveCount = filteredCreatives.filter((c) => c.status === "inactive").length
  const newCount = filteredCreatives.filter((c) => c.status === "new").length
  const archivedCount = filteredCreatives.filter((c) => c.status === "archived").length
  const kitCount = filteredCreativeKits.length

  const totalPages = Math.ceil(
    (isCreativeKitsView ? filteredCreativeKits.length : filteredCreatives.length) / viewPerPage
  )

  const startIndex = (currentPage - 1) * viewPerPage
  const endIndex = startIndex + viewPerPage

  const paginatedCreatives = filteredCreatives.slice(startIndex, endIndex)
  const paginatedCreativeKits = filteredCreativeKits.slice(startIndex, endIndex)

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) setCurrentPage(page)
  }

  return (
    <div className="mx-auto px-4 py-6 w-full">
      <div className="flex flex-col ">
        <div className="space-y-6">
          <Header onCreateNew={toggleCreatives} onDateRangeChange={handleDateRangeChange} />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <StatsCard title="Ad creatives" count={allCount} percentChange={2.4} />
            <StatsCard title="Active creatives" count={activeCount} percentChange={2.4} />
            <StatsCard title="Inactive creatives" count={inactiveCount} percentChange={2.4} />
          </div>
          <div className=" border border-gray-2 py-5 rounded-t-xl">
            <FilterBar
              setViewPerPage={setViewPerPage}
              sortDirection={sortDirection}
              setSortDirection={setSortDirection}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              viewPerPage={viewPerPage}
              minimumSpent={minimumSpent}
              setMinimumSpent={setMinimumSpent}
            />
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 bg-gray-100 border relative">
        <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="px-2 py-2 z-50 border rounded-full mb-4 absolute -top-4 -left-4 bg-white hidden lg:flex"
              >
                {isSidebarOpen ? (
                  <ChevronDoubleLeftIcon className="w-4 h-4 font-light text-gray-500" />
                ) : (
                  <ChevronDoubleRightIcon className="w-4 h-4 font-light text-gray-500" />
                )}
              </button>
          {isSidebarOpen && (
            <div className="lg:w-1/5 bg-white pt-2 px-3">
              <Sidebar
                active={activeSidebar}
                setActive={setActiveSidebar}
                counts={{
                  kit: kitCount,
                  all: allCount,
                  active: activeCount,
                  inactive: inactiveCount,
                  drafts: 0,
                  archived: archivedCount,
                  new: newCount,
                }}
                isOpen={isSidebarOpen}
                onClose={() => setIsSidebarOpen(false)}
              />
            </div>
          )}


          <div
            className={`${isSidebarOpen ? "lg:w-4/5" : "w-full"
              } transition-all duration-300  -ml-6`}
          >
            <div className="  p-6 w-full relative">
              <div className={`mt-6 ml-5 ${isSidebarOpen ? "lg:hidden flex" : "flex"}`}>
                <Tabs
                  active={activeSidebar}
                  setActive={setActiveSidebar}
                  counts={{
                    kit: kitCount,
                    all: allCount,
                    active: activeCount,
                    inactive: inactiveCount,
                    new: newCount,
                    archived: archivedCount,
                  }}
                />
              </div>

              {(isCreativeKitsView ? filteredCreativeKits.length === 0 : filteredCreatives.length === 0) ? (
                <EmptyState onCreateNew={toggleCreatives} />
              ) : (
                <>
                  <div className={`grid ${isCreativeKitsView ? (!isSidebarOpen ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3" : "grid-cols-1 md:grid-cols-2") : "grid-cols-1 md:grid-cols-2 lg:grid-cols-4 "} gap-4 mt-6 pl-5`}>
                    {isCreativeKitsView
                      ? paginatedCreativeKits.map((kit) => (
                        <CreativeKitCard key={kit.id} kit={kit} />
                      ))
                      : paginatedCreatives.map((creative) => (
                        <CreativeCard key={creative.id} creative={creative} />
                      ))}
                  </div>
                  <Pagination
                    totalPages={totalPages}
                    handlePageChange={handlePageChange}
                    currentPage={currentPage}
                  />
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
