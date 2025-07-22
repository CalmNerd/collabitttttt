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

export const randomPastelColorGenerator = (): string => {
  const hue = Math.floor(Math.random() * 360)
  const saturation = Math.floor(Math.random() * 30) + 70
  const lightness = Math.floor(Math.random() * 20) + 70
  return `hsl(${hue}, ${saturation}%, ${lightness}%)`
}

// Utility function to format count display
export const formatItemCount = (count: number): string => {
  if (count <= 10) return count.toString();
  if (count <= 20) return "10+";
  if (count <= 50) return "20+";
  if (count <= 100) return "50+";
  if (count <= 200) return "100+";
  return "200+";
};

export const formatTimestamp = (timestamp: string): string => {
  const date = new Date(timestamp);
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  }).replace(',', '');
};


// Determine campaign status based on dates
export const getCampaignStatus = (startDate: string, endDate: string) => {
  const now = new Date();
  const start = new Date(startDate);
  const end = new Date(endDate);

  if (now < start) return 'Upcoming';
  if (now > end) return 'Past';
  return 'Ongoing';
};