import { useState, useRef, useEffect } from 'react'
import { CameraIcon, HeartIcon, BookmarkIcon, ClockIcon, PencilIcon, CheckIcon, XMarkIcon, ShoppingBagIcon, FolderIcon } from '@heroicons/react/24/outline'
import { BellIcon, HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid'
import { useUpdateProfile, useUpdateProfilePicture } from '@/hooks/useAuth'
import { useAuthStore } from '@/store/authStore'
import { getInitials, formatDate } from '@/utils/helpers'
import Button from '@/components/common/Button'
import Input from '@/components/common/Input'
import { Link } from 'react-router-dom'

// Temporary hooks - will be replaced with real API calls
const useLikedArtworks = () => ({ data: [], isLoading: false, refetch: () => {} })
const useSavedArtworks = () => ({ data: [], isLoading: false, refetch: () => {} })
const useViewHistory = () => ({ data: [], isLoading: false, refetch: () => {} })

const getImageUrl = (url: string | undefined) => {
  if (!url || url.includes('default-avatar') || url.includes('yourstorage.blob.core.windows.net')) {
    return '/default-avatar.jpg'
  }
  if (url.startsWith('http')) return url
  if (url.startsWith('/')) return `${import.meta.env.VITE_API_BASE_URL}${url}`
  return `${import.meta.env.VITE_API_BASE_URL}/${url}`
}

export default function VisitorProfilePage() {
  const { user } = useAuthStore()
  const [displayName, setDisplayName] = useState(user?.displayName ?? '')
  const [bio, setBio] = useState(user?.bio ?? '')
  const [activeTab, setActiveTab] = useState<'liked' | 'saved' | 'history'>('liked')
  const [imageError, setImageError] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const { mutate: updateProfile, isPending: isUpdating } = useUpdateProfile()
  const { mutate: updatePicture, isPending: isUploadingPic } = useUpdateProfilePicture()
  const { data: likedArtworks, isLoading: loadingLiked, refetch: refetchLiked } = useLikedArtworks()
  const { data: savedArtworks, isLoading: loadingSaved, refetch: refetchSaved } = useSavedArtworks()
  const { data: viewHistory, isLoading: loadingHistory, refetch: refetchHistory } = useViewHistory()

  useEffect(() => {
    setImageError(false)
  }, [user])

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    updateProfile({
      displayName: displayName || undefined,
      bio: bio || undefined,
    }, {
      onSuccess: () => {
        setIsEditing(false)
        setShowSuccess(true)
        setTimeout(() => setShowSuccess(false), 3000)
      }
    })
  }

  const handlePictureChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      updatePicture(file, {
        onSuccess: () => {
          setShowSuccess(true)
          setTimeout(() => setShowSuccess(false), 3000)
        }
      })
    }
  }

  const handleCancel = () => {
    setDisplayName(user?.displayName ?? '')
    setBio(user?.bio ?? '')
    setIsEditing(false)
  }

  const tabs = [
    { id: 'liked', label: 'Liked', icon: HeartIcon, activeIcon: HeartSolidIcon, count: likedArtworks?.length || 0, refetch: refetchLiked },
    { id: 'saved', label: 'Saved', icon: BookmarkIcon, activeIcon: BookmarkIcon, count: savedArtworks?.length || 0, refetch: refetchSaved },
    { id: 'history', label: 'History', icon: ClockIcon, activeIcon: ClockIcon, count: viewHistory?.length || 0, refetch: refetchHistory },
  ]

  const currentTab = tabs.find(t => t.id === activeTab) || tabs[0]
  const isLoading = activeTab === 'liked' ? loadingLiked : activeTab === 'saved' ? loadingSaved : loadingHistory
  const artworks = activeTab === 'liked' ? likedArtworks : activeTab === 'saved' ? savedArtworks : viewHistory

  useEffect(() => {
    currentTab.refetch?.()
  }, [activeTab])

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {showSuccess && (
        <div className="fixed top-20 right-4 z-50 animate-slide-in-right">
          <div className="flex items-center gap-2 bg-emerald-500 text-white px-4 py-2 rounded-lg shadow-lg">
            <CheckIcon className="w-5 h-5" />
            <span className="text-sm">Profile updated!</span>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-stone-800">My Profile</h1>
          <p className="text-sm text-stone-500 mt-0.5">Manage your personal information and collection</p>
        </div>
        {!isEditing && (
          <button
            onClick={() => setIsEditing(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium bg-gallery-600 text-white hover:bg-gallery-700 transition-all"
          >
            <PencilIcon className="w-4 h-4" />
            Edit Profile
          </button>
        )}
      </div>

      <Link to="/settings/notifications" className="...">
        <BellIcon className="w-4 h-4" />
        Notification Settings
      </Link>

      {/* Profile Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-stone-100 overflow-hidden mb-8">
        <div className="p-6">
          <div className="flex items-center gap-6">
            <div className="relative shrink-0">
              {user?.profilePicUrl && !imageError ? (
                <img
                  src={getImageUrl(user.profilePicUrl)}
                  alt={user.displayName ?? 'Profile picture'}
                  className="w-24 h-24 rounded-full object-cover ring-4 ring-gallery-200"
                  onError={() => setImageError(true)}
                />
              ) : (
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-gallery-500 to-purple-600 flex items-center justify-center ring-4 ring-gallery-200 text-2xl font-bold text-white">
                  {getInitials(user?.displayName)}
                </div>
              )}
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploadingPic}
                className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-gallery-600 border-2 border-white flex items-center justify-center hover:bg-gallery-500 transition-colors disabled:opacity-50"
              >
                {isUploadingPic ? (
                  <div className="w-4 h-4 border border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <CameraIcon className="h-4 w-4 text-white" />
                )}
              </button>
              <input ref={fileInputRef} type="file" accept="image/*" onChange={handlePictureChange} className="hidden" />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-xl font-semibold text-stone-800">{user?.displayName || 'Art Enthusiast'}</h2>
                <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-gallery-100 text-gallery-700 border border-gallery-200">
                  {user?.userType}
                </span>
              </div>
              <p className="text-sm text-stone-500 mt-0.5">{user?.email}</p>
              <p className="text-xs text-stone-400 mt-2">Member since {user?.createdAt ? formatDate(user.createdAt) : ''}</p>
            </div>
          </div>

          {isEditing && (
            <form onSubmit={handleSave} className="mt-6 pt-6 border-t border-stone-100 space-y-4">
              <Input
                label="Display name"
                value={displayName}
                onChange={e => setDisplayName(e.target.value)}
                placeholder="Your public name"
                maxLength={100}
              />
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-stone-700">Bio <span className="text-stone-400 ml-1">(optional)</span></label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Tell us about your art interests..."
                  rows={3}
                  maxLength={500}
                  className="w-full border border-stone-200 rounded-xl px-4 py-2.5 text-sm text-stone-700 placeholder:text-stone-400 resize-none focus:outline-none focus:ring-2 focus:ring-gallery-500"
                />
                <p className="text-xs text-stone-400 text-right">{bio.length}/500</p>
              </div>
              <div className="flex items-center gap-3 pt-2">
                <Button type="submit" isLoading={isUpdating}>Save Changes</Button>
                <button type="button" onClick={handleCancel} className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium bg-stone-100 text-stone-600 hover:bg-stone-200 transition-all">
                  <XMarkIcon className="w-4 h-4" /> Cancel
                </button>
              </div>
            </form>
          )}

          {!isEditing && bio && (
            <div className="mt-6 pt-6 border-t border-stone-100">
              <h3 className="text-sm font-medium text-stone-700 mb-2">Bio</h3>
              <p className="text-stone-600 text-sm leading-relaxed">{bio}</p>
            </div>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-stone-100 mb-6">
        <div className="flex gap-6">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 pb-3 text-sm font-medium transition-colors ${activeTab === tab.id ? 'border-b-2 border-gallery-500 text-gallery-600' : 'text-stone-500 hover:text-stone-700'}`}
            >
              {activeTab === tab.id ? <tab.activeIcon className="w-4 h-4" /> : <tab.icon className="w-4 h-4" />}
              {tab.label}
              {tab.count > 0 && <span className="px-1.5 py-0.5 text-xs bg-stone-100 text-stone-600 rounded-full">{tab.count}</span>}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="min-h-[300px]">
        {isLoading ? (
          <div className="flex justify-center py-12"><div className="w-8 h-8 border-2 border-gallery-500 border-t-transparent rounded-full animate-spin" /></div>
        ) : artworks?.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-stone-100">
            {currentTab.id === 'liked' && <><HeartIcon className="w-12 h-12 text-stone-300 mx-auto mb-3" /><p className="text-stone-500">You haven't liked any artworks yet</p></>}
            {currentTab.id === 'saved' && <><BookmarkIcon className="w-12 h-12 text-stone-300 mx-auto mb-3" /><p className="text-stone-500">You haven't saved any artworks yet</p></>}
            {currentTab.id === 'history' && <><ClockIcon className="w-12 h-12 text-stone-300 mx-auto mb-3" /><p className="text-stone-500">You haven't viewed any artworks yet</p></>}
            <Link to="/browse" className="text-gallery-600 text-sm mt-3 inline-block hover:text-gallery-700">Browse galleries →</Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
            {artworks?.map((artwork: any) => (
              <Link key={artwork.id} to={`/artwork/${artwork.id}`} className="group bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md border border-stone-100 transition-all">
                <div className="aspect-square overflow-hidden bg-stone-100">
                  <img src={artwork.imageUrl} alt={artwork.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                </div>
                <div className="p-3">
                  <p className="text-sm font-medium text-stone-800 truncate group-hover:text-gallery-600">{artwork.title}</p>
                  <p className="text-xs text-stone-500 mt-0.5">{artwork.artistName}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Links Row */}
      <div className="flex flex-wrap gap-3 mt-8">
        <Link to="/collections" className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium bg-stone-100 text-stone-600 hover:bg-stone-200 transition-all">
          <FolderIcon className="w-4 h-4" /> My Collections
        </Link>
        <Link to="/orders" className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium bg-stone-100 text-stone-600 hover:bg-stone-200 transition-all">
          <ShoppingBagIcon className="w-4 h-4" /> Order History
        </Link>
      </div>

      {/* Account Info */}
      <div className="mt-10 pt-8 border-t border-stone-100">
        <h2 className="text-sm font-semibold text-stone-500 uppercase tracking-wider mb-4">Account Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <ReadOnlyField label="Email" value={user?.email ?? '—'} />
          <ReadOnlyField label="Account Type" value={user?.userType ?? '—'} />
          <ReadOnlyField label="User ID" value={user?.id?.slice(0, 8) ?? '—'} />
          <ReadOnlyField label="Member Since" value={user?.createdAt ? formatDate(user.createdAt) : '—'} />
        </div>
      </div>
    </div>
  )
}

function ReadOnlyField({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-2.5 px-4 bg-stone-50 rounded-xl border border-stone-100">
      <span className="text-xs text-stone-500">{label}</span>
      <span className="text-sm text-stone-700">{value}</span>
    </div>
  )
}