import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const formatFollowerCount = (count: number): string => {
  if (count >= 1000000) {
    const millions = count / 1000000;
    return `${millions.toFixed(millions % 1 === 0 ? 0 : 1)}M`;
  } else if (count >= 1000) {
    const thousands = count / 1000;
    return `${thousands.toFixed(thousands % 1 === 0 ? 0 : 1)}K`;
  }
  return count.toString();
};