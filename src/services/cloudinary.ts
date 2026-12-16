export interface CloudinaryUploadResult {
  secureUrl: string;
  publicId: string;
  format: string;
  bytes: number;
  originalFilename: string;
}

const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME?.trim() || '';
const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET?.trim() || '';

export const isCloudinaryConfigured = Boolean(cloudName && uploadPreset);

export function uploadToCloudinary(
  file: File,
  options?: {
    folder?: string;
    resourceType?: 'image' | 'raw' | 'auto';
    onProgress?: (percent: number) => void;
  }
): Promise<CloudinaryUploadResult> {
  if (!isCloudinaryConfigured) {
    return Promise.reject(
      new Error(
        'Cloudinary is not configured. Set VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET in your .env file.'
      )
    );
  }

  const resourceType = options?.resourceType ?? 'image';
  const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/${resourceType}/upload`;

  return new Promise((resolve, reject) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', uploadPreset);
    if (options?.folder) {
      formData.append('folder', options.folder);
    }

    const xhr = new XMLHttpRequest();
    xhr.open('POST', endpoint);

    xhr.upload.addEventListener('progress', (event) => {
      if (event.lengthComputable && options?.onProgress) {
        const pct = Math.round((event.loaded / event.total) * 100);
        options.onProgress(pct);
      }
    });

    xhr.addEventListener('load', () => {
      try {
        const data = JSON.parse(xhr.responseText || '{}');
        if (xhr.status >= 200 && xhr.status < 300 && data.secure_url) {
          resolve({
            secureUrl: data.secure_url,
            publicId: data.public_id || '',
            format: data.format || '',
            bytes: data.bytes || file.size,
            originalFilename: data.original_filename || file.name,
          });
        } else {
          const message =
            data?.error?.message ||
            `Cloudinary upload failed (HTTP ${xhr.status}). Check your unsigned upload preset settings.`;
          reject(new Error(message));
        }
      } catch {
        reject(new Error(`Cloudinary upload failed with status ${xhr.status}.`));
      }
    });

    xhr.addEventListener('error', () => {
      reject(new Error('Network error while uploading to Cloudinary. Please check your connection.'));
    });

    xhr.addEventListener('abort', () => {
      reject(new Error('Upload was cancelled.'));
    });

    xhr.send(formData);
  });
}
