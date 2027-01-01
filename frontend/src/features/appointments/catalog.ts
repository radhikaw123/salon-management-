export interface ServiceItem {
  id: string;
  name: string;
  category: string;
  durationMin: number;
  price: number;
  bufferMin: number;
  assignedStaffIds: string[];
}

export const OPEN_MIN = 600;
export const CLOSE_MIN = 1140;