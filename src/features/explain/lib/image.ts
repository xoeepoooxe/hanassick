/**
 * 사진을 긴 변 maxSide 이하 JPEG로 줄인다. (PLAN.md: 1600px 이하로 줄여 보낸다)
 * 원본 파일은 어디에도 저장하지 않는다.
 */
export async function resizeToJpeg(file: Blob, maxSide = 1600, quality = 0.85): Promise<string> {
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    const width = Math.round(bitmap.width * scale);
    const height = Math.round(bitmap.height * scale);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('canvas를 쓸 수 없어요');
    ctx.drawImage(bitmap, 0, 0, width, height);
    return canvas.toDataURL('image/jpeg', quality);
  } finally {
    bitmap.close();
  }
}
