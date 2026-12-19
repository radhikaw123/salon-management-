
import { cloudinary, cloudinaryConfigured } from '../../config/cloudinary';

interface UploadedImage {
  imageUrl: string;
  imagePublicId: string;
}

export const uploadServiceImage = async (
  buffer: Buffer,
  mimetype: string
): Promise<UploadedImage> => {
  if (!cloudinaryConfigured) {
    throw new Error('Cloudinary is not configured.');
  }

  if (!buffer || buffer.length === 0) {
    throw new Error('Image file is empty.');
  }

  const base64Image = buffer.toString('base64');
  const dataUri = `data:${mimetype};base64,${base64Image}`;

  const result = await cloudinary.uploader.upload(dataUri, {
    folder: 'salonova/service-categories',
    resource_type: 'image',
  });

  return {
    imageUrl: result.secure_url,
    imagePublicId: result.public_id,
  };
};

export const deleteServiceImage = async (
  imagePublicId?: string
): Promise<void> => {
  if (!imagePublicId) return;

  if (!cloudinaryConfigured) {
    throw new Error('Cloudinary is not configured.');
  }

  const result = await cloudinary.uploader.destroy(imagePublicId, {
    resource_type: 'image',
  });

  if (result.result !== 'ok' && result.result !== 'not found') {
    throw new Error('Failed to delete image from Cloudinary.');
  }
};
