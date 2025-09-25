import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function randomId(prefix = '') {
  return (
    prefix +
    Math.random().toString(36).substring(2, 9) + // random 7-char string
    Date.now().toString(36)                      // timestamp part
  );
}

export function nowISO() { return new Date().toISOString(); }