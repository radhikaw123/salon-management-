import { api } from './api';

// ===============================
// TYPES
// ===============================

export interface ServiceCategoryDto {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ServiceDto {
  id: string;
  category: string;
  name: string;
  description: string;
  durationMins: number;
  bufferMins: number;
  price: number;
  assignedStaffIds: string[];
  isPopular: boolean;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

interface CategoryListResponse {
  success: boolean;
  data: {
    categories: ServiceCategoryDto[];
  };
}

interface CategoryResponse {
  success: boolean;
  data: {
    category: ServiceCategoryDto;
  };
}

interface ServiceListResponse {
  success: boolean;
  data: {
    services: ServiceDto[];
  };
}

interface ServiceResponse {
  success: boolean;
  data: {
    service: ServiceDto;
  };
}

export interface CategoryPayload {
  name: string;
  description?: string;
  imageUri?: string | null;
}

export interface ServicePayload {
  name: string;
  category: string;
  description?: string;
  durationMins: number;
  bufferMins?: number;
  price: number;
  assignedStaffIds?: string[];
  isPopular?: boolean;
  isActive?: boolean;
}

// ===============================
// CATEGORY API
// ===============================

export const fetchCategories = async (): Promise<ServiceCategoryDto[]> => {
  const response = await api.get<CategoryListResponse>(
    '/services/categories'
  );

  return response.data.data.categories;
};

export const createCategory = async (
  payload: CategoryPayload
): Promise<ServiceCategoryDto> => {
  const formData = new FormData();

  formData.append('name', payload.name.trim());
  formData.append('description', payload.description?.trim() ?? '');

  if (
    payload.imageUri &&
    !payload.imageUri.startsWith('http://') &&
    !payload.imageUri.startsWith('https://')
  ) {
    const filename = payload.imageUri.split('/').pop() ?? 'category.jpg';
    const extension = filename.split('.').pop()?.toLowerCase();

    const mimeType =
      extension === 'png'
        ? 'image/png'
        : extension === 'webp'
          ? 'image/webp'
          : 'image/jpeg';

    formData.append(
      'image',
      {
        uri: payload.imageUri,
        name: filename,
        type: mimeType,
      } as any
    );
  }

  const response = await api.post<CategoryResponse>(
    '/services/categories',
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }
  );

  return response.data.data.category;
};

export const updateCategory = async (
  id: string,
  payload: CategoryPayload
): Promise<ServiceCategoryDto> => {
  const formData = new FormData();

  formData.append('name', payload.name.trim());
  formData.append('description', payload.description?.trim() ?? '');

  if (
    payload.imageUri &&
    !payload.imageUri.startsWith('http://') &&
    !payload.imageUri.startsWith('https://')
  ) {
    const filename = payload.imageUri.split('/').pop() ?? 'category.jpg';
    const extension = filename.split('.').pop()?.toLowerCase();

    const mimeType =
      extension === 'png'
        ? 'image/png'
        : extension === 'webp'
          ? 'image/webp'
          : 'image/jpeg';

    formData.append(
      'image',
      {
        uri: payload.imageUri,
        name: filename,
        type: mimeType,
      } as any
    );
  }

  const response = await api.patch<CategoryResponse>(
    `/services/categories/${id}`,
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }
  );

  return response.data.data.category;
};

export const deleteCategory = async (id: string): Promise<void> => {
  await api.delete(`/services/categories/${id}`);
};

// ===============================
// SERVICE API
// ===============================

export const fetchServices = async (): Promise<ServiceDto[]> => {
  const response = await api.get<ServiceListResponse>('/services');

  return response.data.data.services;
};

export const createService = async (
  payload: ServicePayload
): Promise<ServiceDto> => {
  const response = await api.post<ServiceResponse>(
    '/services',
    payload
  );

  return response.data.data.service;
};

export const updateService = async (
  id: string,
  payload: Partial<ServicePayload>
): Promise<ServiceDto> => {
  const response = await api.patch<ServiceResponse>(
    `/services/${id}`,
    payload
  );

  return response.data.data.service;
};

export const deleteService = async (id: string): Promise<void> => {
  await api.delete(`/services/${id}`);
};

// ===============================
// DURATION CONVERSION
// ===============================

export const durationLabelToMinutes = (duration: string): number => {
  const value = duration.trim().toLowerCase();

  const hourMatch = value.match(/(\d+(?:\.\d+)?)\s*h/);
  const minuteMatch = value.match(/(\d+)\s*m/);

  const hours = hourMatch ? Number(hourMatch[1]) : 0;
  const minutes = minuteMatch ? Number(minuteMatch[1]) : 0;

  const total = hours * 60 + minutes;

  return total > 0 ? total : 60;
};

export const durationMinutesToLabel = (minutes: number): string => {
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (hours > 0 && remainingMinutes > 0) {
    return `${hours}h ${remainingMinutes}m`;
  }

  if (hours > 0) {
    return `${hours}h`;
  }

  return `${minutes}m`;
};