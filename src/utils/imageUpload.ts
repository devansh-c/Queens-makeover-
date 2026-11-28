/**
 * Compresses an image File selected from phone gallery or desktop into a lightweight
 * JPEG data URL (~25–140 KB) guaranteed to fit inside Firestore documents and load fast on mobile.
 */
export function compressImageFile(file: File, maxDimension = 720, quality = 0.74): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Please select a valid image file (JPG, PNG, or WebP).'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Could not decode the selected image.'));
      img.onload = () => {
        const renderAt = (targetMax: number, targetQuality: number): string | null => {
          let { width, height } = img;
          if (width > targetMax || height > targetMax) {
            if (width >= height) {
              height = Math.max(1, Math.round((height * targetMax) / width));
              width = targetMax;
            } else {
              width = Math.max(1, Math.round((width * targetMax) / height));
              height = targetMax;
            }
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) return null;
          ctx.fillStyle = '#FAF8F6';
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);
          return canvas.toDataURL('image/jpeg', targetQuality);
        };

        // Progressive steps so even high-res mobile camera photos always fit cleanly under 280KB
        const attempts: [number, number][] = [
          [maxDimension, quality],
          [maxDimension, 0.56],
          [560, 0.58],
          [440, 0.5],
          [360, 0.44],
        ];

        for (const [dim, q] of attempts) {
          const dataUrl = renderAt(dim, q);
          if (!dataUrl) {
            reject(new Error('Canvas context unavailable.'));
            return;
          }
          if (dataUrl.length <= 280000) {
            resolve(dataUrl);
            return;
          }
        }

        reject(new Error('Image is still too large. Please pick a smaller photo.'));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
