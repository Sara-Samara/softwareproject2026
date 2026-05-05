import { useEffect, useRef } from 'react'

interface HlsVideoPlayerProps {
  hlsUrl: string
  controls?: boolean
  muted?: boolean
  autoPlay?: boolean
  className?: string
  onError?: () => void
}

export default function HlsVideoPlayer({
  hlsUrl,
  controls = true,
  muted = false,
  autoPlay = true,
  className,
  onError,
}: HlsVideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const video = videoRef.current
    if (!video || !hlsUrl) return

    let hlsInstance: import('hls.js').default | null = null

    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = hlsUrl
      return
    }

    import('hls.js').then(({ default: Hls }) => {
      if (!Hls.isSupported()) {
        console.error('HLS is not supported in this browser')
        onError?.()
        return
      }

      hlsInstance = new Hls({
        enableWorker: true,
        lowLatencyMode: true,  
        backBufferLength: 90,
      })

      hlsInstance.loadSource(hlsUrl)
      hlsInstance.attachMedia(video)

      hlsInstance.on(Hls.Events.ERROR, (_, data) => {
        if (data.fatal) {
          console.error('HLS fatal error:', data)
          onError?.()
        }
      })
    })

    return () => {
      hlsInstance?.destroy()
    }
  }, [hlsUrl, onError])

  return (
    <video
      ref={videoRef}
      autoPlay={autoPlay}
      playsInline
      muted={muted}
      controls={controls}
      className={className}
    />
  )
}