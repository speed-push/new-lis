import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * 合并 Tailwind 类名，后传入的覆盖先传入的
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
