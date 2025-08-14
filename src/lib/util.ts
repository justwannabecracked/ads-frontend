import { v4 as uuidv4 } from 'uuid'

export function classNames(...classes: string[]) {
    return classes.filter(Boolean).join(" ")
}


export const generateNumericUUID = (length = 16): string => {
  // Generate UUID and remove non-digits
  const numericUUID = uuidv4().replace(/\D/g, '')

  // Return the required length (default: 16)
  return numericUUID.slice(0, length)
}
