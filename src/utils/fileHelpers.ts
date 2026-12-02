export interface ProcessedUpload {
  dataUrl: string;
  fileName: string;
  fileType: 'image' | 'pdf';
}

/**
 * Compresses an uploaded image using an offscreen canvas so it safely fits
 * inside Firestore's document size limit (~450 KB target).
 */
export async function compressImageFile(file: File, maxDim = 1400): Promise<ProcessedUpload> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image format.'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);

        let quality = 0.82;
        let dataUrl = canvas.toDataURL('image/jpeg', quality);
        while (dataUrl.length > 580_000 && quality > 0.35) {
          quality -= 0.12;
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        }
        if (dataUrl.length > 700_000) {
          reject(new Error('Image is still too large after compression. Please choose a smaller photo or use a Google Drive link.'));
          return;
        }
        resolve({
          dataUrl,
          fileName: file.name,
          fileType: 'image',
        });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Reads a PDF or image upload. Images are compressed automatically; PDFs up to 520 KB
 * are encoded directly so students can download them straight from the site.
 * Larger PDFs should be hosted free on Google Drive and pasted as a link.
 */
export async function processFileUpload(file: File): Promise<ProcessedUpload> {
  if (file.type.startsWith('image/')) {
    return compressImageFile(file);
  }
  if (file.type === 'application/pdf') {
    if (file.size > 520 * 1024) {
      throw new Error(
        'PDF is larger than 520 KB. For large PDFs, upload to Google Drive for free and paste the share link below.'
      );
    }
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Failed to read PDF file.'));
      reader.onload = () => {
        resolve({
          dataUrl: String(reader.result),
          fileName: file.name,
          fileType: 'pdf',
        });
      };
      reader.readAsDataURL(file);
    });
  }
  throw new Error('Please upload an image (JPG/PNG/WebP) or a PDF under 520 KB, or paste a Google Drive link.');
}

export function triggerDownload(url: string, fileName: string) {
  if (!url) return;
  if (url.startsWith('data:')) {
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName || 'download';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return;
  }
  const link = document.createElement('a');
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function formatTimestamp(ts?: { toDate?: () => Date } | null): string {
  if (!ts || typeof ts.toDate !== 'function') return 'Just now';
  return ts.toDate().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
