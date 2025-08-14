import { useEffect, useState, useCallback } from "react";
import { HiOutlineCalendar } from "react-icons/hi2";
import { DateRange, RangeKeyDict } from "react-date-range"
import { format, subDays, parse, differenceInDays, differenceInMonths, isAfter } from "date-fns"

const AdsCalender = ({onDateRangeChange}: {onDateRangeChange: (startDate: Date, endDate: Date) => void}) => {

    const [showCalendar, setShowCalendar] = useState(false)
    const [dateRange, setDateRange] = useState({
      startDate: subDays(new Date(), 7),
      endDate: new Date(),
      key: "selection",
    }) 

    const [startInput, setStartInput] = useState(format(dateRange.startDate, "dd/MM/yyyy"))
    const [endInput, setEndInput] = useState(format(dateRange.endDate, "dd/MM/yyyy"))
  
    const today = new Date()
  
  
    
  // Notify parent of date range changes
  useEffect(() => {
    onDateRangeChange(dateRange.startDate, dateRange.endDate)
  }, [dateRange.startDate, dateRange.endDate])
    
  const handleSelect = (ranges: RangeKeyDict) => {
    const newStartDate = ranges.selection.startDate || subDays(new Date(), 7)
    const newEndDate = ranges.selection.endDate || new Date()
    // Ensure both startDate and endDate are not after today
    const validStartDate = isAfter(newStartDate, today) ? today : newStartDate
    const validEndDate = isAfter(newEndDate, today) ? today : newEndDate
    setDateRange({
      startDate: validStartDate,
      endDate: validEndDate,
      key: "selection",
    })
    setStartInput(format(validStartDate, "dd/MM/yyyy"))
    setEndInput(format(validEndDate, "dd/MM/yyyy"))
  }

  const handleDateInput = useCallback((type: "start" | "end", value: string) => {
    if (type === "start") {
      setStartInput(value)
    } else {
      setEndInput(value)
    }

    // Only parse and update if the input matches the expected format
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(value)) {
      try {
        const parsedDate = parse(value, "dd/MM/yyyy", new Date())
        if (isNaN(parsedDate.getTime())) return // Invalid date
        // Ensure both startDate and endDate are not after today
        if (isAfter(parsedDate, today)) {
          if (type === "start") {
            setStartInput(format(today, "dd/MM/yyyy"))
            setDateRange((prev) => ({ ...prev, startDate: today }))
          } else {
            setEndInput(format(today, "dd/MM/yyyy"))
            setDateRange((prev) => ({ ...prev, endDate: today }))
          }
          return
        }
        setDateRange((prev) => ({
          ...prev,
          [type === "start" ? "startDate" : "endDate"]: parsedDate,
        }))
      } catch (error) {
        console.log("Invalid date format")
      }
    }
  }, [today])



    const handleInputBlur = (type: "start" | "end") => {
        // Revert to the last valid date if the input is invalid
        const currentDate = type === "start" ? dateRange.startDate : dateRange.endDate
        const inputValue = type === "start" ? startInput : endInput
        if (!/^\d{2}\/\d{2}\/\d{4}$/.test(inputValue)) {
          if (type === "start") {
            setStartInput(format(currentDate, "dd/MM/yyyy"))
          } else {
            setEndInput(format(currentDate, "dd/MM/yyyy"))
          }
        }
      }
    
      const toggleCalendar = () => {
        setShowCalendar(!showCalendar)
      }
    
      const formatDate = (date: Date) => format(date, "dd/MM/yyyy")

    const getDateRangeText = () => {
        const diffInDays = Math.abs(differenceInDays(dateRange.endDate, dateRange.startDate))
        if (diffInDays <= 90) {
          return `Last ${diffInDays} day${diffInDays === 1 ? "" : "s"}`
        }
        const diffInMonths = differenceInMonths(dateRange.endDate, dateRange.startDate)
        return `Last ${Math.abs(diffInMonths)} month${Math.abs(diffInMonths) === 1 ? "" : "s"}`
      }

    return (
        <div className="relative flex items-center border border-gray-100 rounded-md shadow-sm px-3 py-2">
        <div className="flex items-center">
          <HiOutlineCalendar 
            className="text-gray-500 mr-2 lg:text-xl cursor-pointer hover:text-gray-700" 
            onClick={toggleCalendar}
          />
          <span className="text-sm text-gray-600">{getDateRangeText()}</span>
        </div>
        <div className="ml-2 -mr-2 text-sm text-gray-200  hidden sm:flex">|</div>
        <div className="items-center space-x-2 text-sm text-gray-600 ml-4 hidden sm:flex">
          <input
            type="text"
            value={startInput}
            onChange={(e) => handleDateInput("start", e.target.value)}
            onBlur={() => handleInputBlur("start")}
            className="w-20 text-sm text-gray-600 border-none focus:outline-none bg-transparent"
            placeholder="dd/MM/yyyy"
          />
          <span>-</span>
          <input
            type="text"
            value={endInput}
            onChange={(e) => handleDateInput("end", e.target.value)}
            onBlur={() => handleInputBlur("end")}
            className="w-20 text-sm text-gray-600 border-none focus:outline-none bg-transparent"
            placeholder="dd/MM/yyyy"
          />
        </div>
        {showCalendar && (
          <div className="absolute top-10 right-0 z-10 bg-white shadow-lg rounded-md border border-gray-100">
            <DateRange
              ranges={[dateRange]}
              onChange={handleSelect}
              maxDate={today}
              rangeColors={["#3b82f6"]}
              showDateDisplay={false}
              direction="horizontal"
              className="rounded-md"
            />
          </div>
        )}
      </div>
    )
}

export default AdsCalender;