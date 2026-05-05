// web-frontend/src/components/audio/AudioGuide.tsx
import { useState, useRef, useEffect } from 'react'
import { PlayIcon, PauseIcon, SpeakerWaveIcon, XMarkIcon } from '@heroicons/react/24/outline'
import api from '@/api/axiosInstance'

interface AudioGuideProps {
  artworkId: string
  title: string
}

export default function AudioGuide({ artworkId, title }: AudioGuideProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [showModal, setShowModal] = useState(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  const generateAudio = async () => {
    if (audioUrl) {
      setShowModal(true)
      return
    }

    setIsLoading(true)
    try {
      const response = await api.get(`/api/audio/generate/${artworkId}`)
      setAudioUrl(response.data.audioUrl)
      setShowModal(true)
    } catch (error) {
      console.error('Failed to generate audio:', error)
      alert('Audio guide temporarily unavailable')
    } finally {
      setIsLoading(false)
    }
  }

  const togglePlay = () => {
    if (!audioRef.current) return
    
    if (isPlaying) {
      audioRef.current.pause()
    } else {
      audioRef.current.play()
    }
    setIsPlaying(!isPlaying)
  }

  const handleClose = () => {
    if (audioRef.current) {
      audioRef.current.pause()
      setIsPlaying(false)
    }
    setShowModal(false)
  }

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.onended = () => setIsPlaying(false)
    }
  }, [audioRef.current])

  return (
    <>
      <button
        onClick={generateAudio}
        disabled={isLoading}
        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-gallery-500 to-purple-600 text-white hover:from-gallery-600 hover:to-purple-700 transition-all disabled:opacity-50"
      >
        {isLoading ? (
          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
        ) : (
          <SpeakerWaveIcon className="w-4 h-4" />
        )}
        <span className="text-sm font-medium">Audio Guide</span>
      </button>

      {/* Audio Player Modal */}
      {showModal && audioUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm" onClick={handleClose}>
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full mx-4 overflow-hidden animate-fade-in" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-4 border-b border-stone-100">
              <div className="flex items-center gap-2">
                <SpeakerWaveIcon className="w-5 h-5 text-gallery-500" />
                <h3 className="font-semibold text-stone-800">Audio Guide: {title}</h3>
              </div>
              <button
                onClick={handleClose}
                className="p-1 rounded-full hover:bg-stone-100 transition-colors"
              >
                <XMarkIcon className="w-5 h-5 text-stone-500" />
              </button>
            </div>

            <div className="p-6">
              <div className="flex flex-col items-center gap-4">
                {/* Artwork thumbnail */}
                <div className="w-32 h-32 rounded-xl overflow-hidden bg-stone-100">
                  <img src={audioUrl.replace('/audio', '/image')} alt={title} className="w-full h-full object-cover" />
                </div>

                {/* Audio Player Controls */}
                <div className="flex items-center gap-4">
                  <button
                    onClick={togglePlay}
                    className="w-12 h-12 rounded-full bg-gallery-600 text-white flex items-center justify-center hover:bg-gallery-700 transition-all hover:scale-105"
                  >
                    {isPlaying ? (
                      <PauseIcon className="w-5 h-5" />
                    ) : (
                      <PlayIcon className="w-5 h-5 ml-0.5" />
                    )}
                  </button>
                  
                  <audio ref={audioRef} src={audioUrl} className="hidden" />
                  
                  <div className="text-sm text-stone-500">
                    {isPlaying ? 'Playing...' : 'Tap play to listen'}
                  </div>
                </div>

                <p className="text-xs text-stone-400 text-center">
                  Listen to an AI-generated description of this artwork
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}