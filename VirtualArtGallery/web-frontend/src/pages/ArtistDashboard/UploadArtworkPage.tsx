// src/pages/ArtistDashboard/UploadArtworkPage.tsx
import { useState, useRef, useCallback, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import {
  CloudArrowUpIcon,
  SparklesIcon,
  PhotoIcon,
  XMarkIcon,
  ArrowLeftIcon,
} from '@heroicons/react/24/outline'
import { useCreateArtwork, useUpdateArtwork, useArtwork } from '@/hooks/useArtworks'
import { aiApi } from '@/api/ai.api'
import { ROUTES, ARTWORK_TYPES } from '@/utils/constants'
import { getApiErrorMessage } from '@/utils/helpers'
import Button from '@/components/common/Button'
import Input from '@/components/common/Input'
import type { ArtworkType } from '@/types'
import toast from 'react-hot-toast'
import { useMutation } from '@tanstack/react-query'

const MAX_FILE_SIZE = 10 * 1024 * 1024

// ✅ Simple state management instead of react-hook-form (to avoid type issues)
export default function UploadArtworkPage() {
  const [searchParams] = useSearchParams()
  const editId = searchParams.get('edit')
  const navigate = useNavigate()
  const isEditMode = Boolean(editId)

  const { data: existingArtwork } = useArtwork(editId ?? '')
  
  // Form state
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [artworkType, setArtworkType] = useState<ArtworkType>('Painting')
  const [materials, setMaterials] = useState('')
  const [dimensions, setDimensions] = useState('')
  const [year, setYear] = useState<string>('')
  const [price, setPrice] = useState<string>('')
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [dragOver, setDragOver] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Populate form when editing
  useEffect(() => {
    if (existingArtwork) {
      setTitle(existingArtwork.title)
      setDescription(existingArtwork.description ?? '')
      setArtworkType(existingArtwork.artworkType as ArtworkType)
      setMaterials(existingArtwork.materials ?? '')
      setDimensions(existingArtwork.dimensions ?? '')
      setYear(existingArtwork.year?.toString() ?? '')
      setPrice(existingArtwork.price?.toString() ?? '')
      setImagePreview(existingArtwork.imageUrl)
    }
  }, [existingArtwork])

  const { mutate: createArtwork, isPending: isCreating } = useCreateArtwork()
  const { mutate: updateArtwork, isPending: isUpdating } = useUpdateArtwork()
  const isSaving = isCreating || isUpdating

  const { mutate: suggestDescription, isPending: isSuggesting } = useMutation({
    mutationFn: () =>
      aiApi.suggestDescription({
        title: title || '',
        artworkType: artworkType || 'Painting',
        materials: materials || undefined,
      }),
    onSuccess: (suggested) => {
      setDescription(suggested)
      toast.success('AI description generated!')
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'AI suggestion failed.'))
    },
  })

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {}
    
    if (!title.trim()) newErrors.title = 'Title is required'
    if (!isEditMode && !imageFile) newErrors.image = 'Please select an image'
    
    if (year && (isNaN(Number(year)) || Number(year) < 1000 || Number(year) > new Date().getFullYear())) {
      newErrors.year = `Year must be between 1000 and ${new Date().getFullYear()}`
    }
    
    if (price && (isNaN(Number(price)) || Number(price) < 0)) {
      newErrors.price = 'Price must be a positive number'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleFile = useCallback((file: File) => {
    if (file.size > MAX_FILE_SIZE) {
      setErrors(prev => ({ ...prev, image: 'File must be under 10 MB.' }))
      return
    }
    if (!file.type.startsWith('image/')) {
      setErrors(prev => ({ ...prev, image: 'Please upload an image file.' }))
      return
    }
    setErrors(prev => {
      const newErrors = { ...prev }
      delete newErrors.image
      return newErrors
    })
    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setDragOver(false)
      const file = e.dataTransfer.files[0]
      if (file) handleFile(file)
    },
    [handleFile],
  )

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return

    const payload = {
      title: title.trim(),
      description: description.trim() || undefined,
      artworkType,
      materials: materials.trim() || undefined,
      dimensions: dimensions.trim() || undefined,
      year: year ? Number(year) : undefined,
      price: price ? Number(price) : undefined,
    }

    if (isEditMode && editId) {
      updateArtwork(
        { id: editId, data: payload },
        { onSuccess: () => navigate(ROUTES.DASHBOARD_ARTWORKS) },
      )
    } else if (imageFile) {
      createArtwork(
        { data: payload, imageFile },
        { onSuccess: () => navigate(ROUTES.DASHBOARD_ARTWORKS) },
      )
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <button
        onClick={() => navigate(ROUTES.DASHBOARD_ARTWORKS)}
        className="flex items-center gap-2 text-stone-500 hover:text-stone-700 mb-6 transition-colors"
      >
        <ArrowLeftIcon className="w-4 h-4" />
        Back to My Artworks
      </button>

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-stone-800">
          {isEditMode ? 'Edit Artwork' : 'Upload Artwork'}
        </h1>
        <p className="text-sm text-stone-500 mt-1">
          {isEditMode
            ? 'Update your artwork details.'
            : 'Share your latest creation with the world.'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Image drop zone */}
        <div>
          <label className="text-sm font-medium text-stone-700 block mb-1.5">
            Artwork image{!isEditMode && <span className="text-gallery-600 ml-1">*</span>}
          </label>

          {imagePreview ? (
            <div className="relative rounded-xl overflow-hidden border border-stone-200 bg-stone-50">
              <img
                src={imagePreview}
                alt="Preview"
                className="w-full max-h-64 object-contain"
              />
              <button
                type="button"
                onClick={() => {
                  setImageFile(null)
                  setImagePreview(null)
                }}
                className="absolute top-2 right-2 p-1.5 bg-black/70 rounded-lg text-white
                           hover:bg-black/90 transition-colors"
                aria-label="Remove image"
              >
                <XMarkIcon className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div
              role="button"
              tabIndex={0}
              aria-label="Upload image — drag and drop or click to browse"
              onDrop={handleDrop}
              onDragOver={(e) => {
                e.preventDefault()
                setDragOver(true)
              }}
              onDragLeave={() => setDragOver(false)}
              onClick={() => fileInputRef.current?.click()}
              onKeyDown={(e) => e.key === 'Enter' && fileInputRef.current?.click()}
              className={[
                'flex flex-col items-center justify-center gap-3 p-10 rounded-xl',
                'border-2 border-dashed cursor-pointer transition-all duration-200',
                dragOver
                  ? 'border-gallery-500 bg-gallery-50 scale-[1.01]'
                  : 'border-stone-300 hover:border-gallery-400 hover:bg-stone-50',
              ].join(' ')}
            >
              {dragOver ? (
                <CloudArrowUpIcon className="h-10 w-10 text-gallery-500 animate-bounce" />
              ) : (
                <PhotoIcon className="h-10 w-10 text-stone-400" />
              )}
              <div className="text-center">
                <p className="text-sm font-medium text-stone-600">
                  {dragOver ? 'Drop it!' : 'Drag & drop your image here'}
                </p>
                <p className="text-xs text-stone-400 mt-1">
                  or click to browse · JPG, PNG, WebP · max 10 MB
                </p>
              </div>
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleFileInput}
            className="hidden"
          />
          
          {errors.image && (
            <p className="text-xs text-red-500 mt-1.5">{errors.image}</p>
          )}
        </div>

        {/* Title */}
        <div>
          <Input
            label="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Name your artwork"
            required
            error={errors.title}
          />
        </div>

        {/* Artwork Type */}
        <div>
          <label className="text-sm font-medium text-stone-700 block mb-1.5">Type</label>
          <select
            value={artworkType}
            onChange={(e) => setArtworkType(e.target.value as ArtworkType)}
            className="w-full bg-white border border-stone-300 rounded-xl
                       px-3 py-2.5 text-sm text-stone-900 transition-colors
                       focus:outline-none focus:ring-2 focus:ring-gallery-500 focus:border-transparent
                       hover:border-gallery-400"
          >
            {ARTWORK_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        {/* Description + AI button */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-sm font-medium text-stone-700">Description</label>
            <button
              type="button"
              onClick={() => suggestDescription()}
              disabled={!title || isSuggesting}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium
                         text-gallery-600 border border-gallery-200 hover:border-gallery-400
                         hover:bg-gallery-50 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {isSuggesting ? (
                <span className="animate-pulse">Generating…</span>
              ) : (
                <>
                  <SparklesIcon className="h-3.5 w-3.5" />
                  Suggest with AI
                </>
              )}
            </button>
          </div>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe your artwork, inspiration, technique…"
            rows={4}
            maxLength={2000}
            className="w-full bg-white border border-stone-300 rounded-xl
                       px-3 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 resize-none
                       focus:outline-none focus:ring-2 focus:ring-gallery-500 focus:border-transparent
                       hover:border-gallery-400 transition-colors"
          />
          <p className="text-xs text-stone-400 text-right mt-1">{description.length}/2000</p>
        </div>

        {/* Materials & Dimensions */}
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Materials"
            value={materials}
            onChange={(e) => setMaterials(e.target.value)}
            placeholder="Oil on canvas"
          />
          <Input
            label="Dimensions"
            value={dimensions}
            onChange={(e) => setDimensions(e.target.value)}
            placeholder='24" × 36"'
          />
        </div>

        {/* Year & Price */}
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Year"
            type="number"
            value={year}
            onChange={(e) => setYear(e.target.value)}
            placeholder={String(new Date().getFullYear())}
            min="1000"
            max={new Date().getFullYear()}
            error={errors.year}
          />
          <Input
            label="Price (USD)"
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="Leave blank if not for sale"
            min="0"
            step="0.01"
            error={errors.price}
          />
        </div>

        {/* Submit buttons */}
        <div className="flex items-center gap-3 pt-2">
          <Button type="submit" isLoading={isSaving}>
            {isEditMode ? 'Save Changes' : 'Upload Artwork'}
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={() => navigate(ROUTES.DASHBOARD_ARTWORKS)}
          >
            Cancel
          </Button>
        </div>
      </form>
    </div>
  )
}