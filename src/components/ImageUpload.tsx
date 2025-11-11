import { useState, useRef, useEffect } from 'react'
import { Upload, X, ChevronUp, ChevronDown } from 'lucide-react'
import { uploadImage, getEntityImages, deleteImage, reorderImages } from '../server/image.server'
import type { Image } from '../db/schema'

interface ImageUploadProps {
  entityType: 'venue' | 'court'
  entityId: string
  onImageAdded?: () => void
}

export function ImageUpload({ entityType, entityId, onImageAdded }: ImageUploadProps) {
  const [images, setImages] = useState<Image[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [dragActive, setDragActive] = useState(false)

  // Load images on mount
  useEffect(() => {
    loadImages()
  }, [entityId])

  const loadImages = async () => {
    setIsLoading(true)
    try {
      const loadedImages = await getEntityImages({ data: entityId })
      setImages(loadedImages)
    } catch (error) {
      console.error('Failed to load images:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleFileSelect = async (files: FileList | null) => {
    if (!files || files.length === 0) return

    for (let i = 0; i < files.length; i++) {
      const file = files[i]

      // Validate file type
      if (!file.type.startsWith('image/')) {
        alert('Only image files are allowed')
        continue
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('File size must be less than 5MB')
        continue
      }

      setUploading(true)
      try {
        // Convert file to base64
        const reader = new FileReader()
        reader.onload = async (e) => {
          const base64 = e.target?.result as string
          const base64Data = base64.split(',')[1]

          try {
            await uploadImage({
              data: {
                entityType,
                entityId,
                fileName: file.name,
                fileData: base64Data,
                mimeType: file.type,
              },
            })
            await loadImages()
            onImageAdded?.()
          } catch (error) {
            console.error('Failed to upload image:', error)
            alert('Failed to upload image')
          }
        }
        reader.readAsDataURL(file)
      } finally {
        setUploading(false)
      }
    }

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    handleFileSelect(e.dataTransfer.files)
  }

  const handleDeleteImage = async (imageId: string) => {
    if (confirm('Are you sure you want to delete this image?')) {
      try {
        await deleteImage({ data: { imageId } })
        await loadImages()
      } catch (error) {
        console.error('Failed to delete image:', error)
        alert('Failed to delete image')
      }
    }
  }

  const handleMoveImage = async (index: number, direction: 'up' | 'down') => {
    const newImages = [...images]
    const newIndex = direction === 'up' ? index - 1 : index + 1

    if (newIndex < 0 || newIndex >= newImages.length) return

    ;[newImages[index], newImages[newIndex]] = [newImages[newIndex], newImages[index]]
    const imageIds = newImages.map((img) => img.id)

    try {
      await reorderImages({ data: { imageIds } })
      setImages(newImages)
    } catch (error) {
      console.error('Failed to reorder images:', error)
      alert('Failed to reorder images')
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Images</h3>
        <span className="text-sm text-gray-500">{images.length} image(s)</span>
      </div>

      {/* Upload Area */}
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
          dragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 bg-gray-50'
        } ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}
        onClick={() => !uploading && fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*"
          onChange={(e) => handleFileSelect(e.target.files)}
          disabled={uploading}
          className="hidden"
        />

        <Upload className="w-8 h-8 mx-auto mb-2 text-gray-400" />
        <p className="text-gray-600 font-medium">
          {uploading ? 'Uploading...' : 'Drag and drop images or click to select'}
        </p>
        <p className="text-gray-500 text-sm mt-1">
          Supported formats: JPG, PNG, WebP. Max 5MB per file.
        </p>
      </div>

      {/* Images Gallery */}
      {isLoading ? (
        <div className="text-center py-8 text-gray-500">Loading images...</div>
      ) : images.length > 0 ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {images.map((image, index) => (
            <div key={image.id} className="relative group">
              <img
                src={image.filePath}
                alt={image.fileName}
                className="w-full h-40 object-cover rounded-lg"
              />

              {/* Overlay */}
              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 rounded-lg transition-all flex items-center justify-center gap-1 opacity-0 group-hover:opacity-100">
                <button
                  onClick={() => handleMoveImage(index, 'up')}
                  disabled={index === 0}
                  className="p-1 bg-white rounded hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Move up"
                >
                  <ChevronUp className="w-4 h-4" />
                </button>

                <button
                  onClick={() => handleMoveImage(index, 'down')}
                  disabled={index === images.length - 1}
                  className="p-1 bg-white rounded hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Move down"
                >
                  <ChevronDown className="w-4 h-4" />
                </button>

                <button
                  onClick={() => handleDeleteImage(image.id)}
                  className="p-1 bg-red-500 text-white rounded hover:bg-red-600"
                  title="Delete image"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Display Order Badge */}
              <span className="absolute top-2 left-2 bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded">
                {index + 1}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-center py-8 text-gray-500">No images yet. Upload your first image!</p>
      )}
    </div>
  )
}
