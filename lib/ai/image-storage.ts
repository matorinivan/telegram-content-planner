import { put } from '@vercel/blob'

/**
 * Downloads an image from a URL and uploads it to Vercel Blob storage
 * @param imageUrl - The temporary URL from OpenAI DALL-E
 * @returns The permanent URL from Vercel Blob
 */
export async function uploadAiImage(imageUrl: string): Promise<string> {
  try {
    // 1. Download the image from OpenAI URL
    const response = await fetch(imageUrl)

    if (!response.ok) {
      throw new Error(`Failed to download image: ${response.statusText}`)
    }

    const blob = await response.blob()

    // 2. Generate a unique filename
    const timestamp = Date.now()
    const randomString = Math.random().toString(36).substring(7)
    const filename = `ai-generated/${timestamp}-${randomString}.png`

    // 3. Upload to Vercel Blob
    const { url } = await put(filename, blob, {
      access: 'public',
      addRandomSuffix: false,
    })

    // 4. Return the permanent URL
    return url
  } catch (error) {
    console.error('Error uploading AI image to Vercel Blob:', error)
    throw new Error(
      error instanceof Error
        ? `Image upload failed: ${error.message}`
        : 'Image upload failed'
    )
  }
}

/**
 * Converts a base64 data URL to a Blob
 * @param dataUrl - Base64 data URL
 * @returns Blob object
 */
export function dataUrlToBlob(dataUrl: string): Blob {
  const arr = dataUrl.split(',')
  const mimeMatch = arr[0].match(/:(.*?);/)
  const mime = mimeMatch ? mimeMatch[1] : 'image/png'
  const bstr = atob(arr[1])
  let n = bstr.length
  const u8arr = new Uint8Array(n)

  while (n--) {
    u8arr[n] = bstr.charCodeAt(n)
  }

  return new Blob([u8arr], { type: mime })
}

/**
 * Uploads a base64 image to Vercel Blob storage
 * @param dataUrl - Base64 data URL
 * @returns The permanent URL from Vercel Blob
 */
export async function uploadBase64Image(dataUrl: string): Promise<string> {
  try {
    const blob = dataUrlToBlob(dataUrl)

    const timestamp = Date.now()
    const randomString = Math.random().toString(36).substring(7)
    const filename = `uploads/${timestamp}-${randomString}.png`

    const { url } = await put(filename, blob, {
      access: 'public',
      addRandomSuffix: false,
    })

    return url
  } catch (error) {
    console.error('Error uploading base64 image to Vercel Blob:', error)
    throw new Error(
      error instanceof Error
        ? `Image upload failed: ${error.message}`
        : 'Image upload failed'
    )
  }
}
