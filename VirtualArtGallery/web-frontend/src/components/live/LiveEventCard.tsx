// src/components/live/LiveEventCard.tsx 

import { Link } from 'react-router-dom'
import { CalendarIcon, ClockIcon, EyeIcon, UserIcon } from '@heroicons/react/24/outline'
import { formatDistanceToNow, format } from 'date-fns'
import type { LiveEvent } from '@/types'

interface LiveEventCardProps {
  event: LiveEvent
}

const statusConfig = {
  Scheduled: { badge: 'Upcoming', badgeClass: 'bg-blue-100 text-blue-700' },
  Live: { badge: '🔴 LIVE', badgeClass: 'bg-red-500 text-white animate-pulse' },
  Ended: { badge: 'Ended', badgeClass: 'bg-stone-100 text-stone-600' },
}

export default function LiveEventCard({ event }: LiveEventCardProps) {
  const isLive = event.status === 'Live'
  const isUpcoming = event.status === 'Scheduled'
  const config = statusConfig[event.status as keyof typeof statusConfig] || statusConfig.Scheduled

  const formatDateSafe = (dateString: string, formatStr: string) => {
    try {
      const date = new Date(dateString)
      if (isNaN(date.getTime())) return 'Invalid date'
      return format(date, formatStr)
    } catch {
      return 'Invalid date'
    }
  }

  const getTimeRemaining = (scheduledStart: string) => {
    try {
      const startDate = new Date(scheduledStart)
      if (isNaN(startDate.getTime())) return 'Invalid date'
      return formatDistanceToNow(startDate, { addSuffix: true })
    } catch {
      return 'Invalid date'
    }
  }

  const getEndedTime = (actualEnd: string | null) => {
    if (!actualEnd) return 'Ended'
    try {
      const endDate = new Date(actualEnd)
      if (isNaN(endDate.getTime())) return 'Ended'
      return `Ended ${formatDistanceToNow(endDate, { addSuffix: true })}`
    } catch {
      return 'Ended'
    }
  }

  return (
    <Link
      to={`/live/${event.id}`}
      className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg border border-stone-100 hover:border-gallery-200 transition-all duration-300 block"
    >
      {/* Thumbnail */}
      <div className="relative aspect-video overflow-hidden bg-stone-100">
        {event.thumbnailUrl ? (
          <img
            src={event.thumbnailUrl}
            alt={event.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gallery-100 to-purple-100">
            <span className="text-4xl">🎥</span>
          </div>
        )}

        {/* Status Badge */}
        <div className="absolute top-3 left-3">
          <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${config.badgeClass}`}>
            {config.badge}
          </span>
        </div>

        {/* Viewer Count (Live only) */}
        {isLive && (
          <div className="absolute top-3 right-3">
            <span className="flex items-center gap-1 px-2 py-1 rounded-full bg-black/60 backdrop-blur-sm text-white text-xs">
              <EyeIcon className="w-3 h-3" />
              {event.viewerCount} watching
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="font-semibold text-stone-800 text-base line-clamp-1 group-hover:text-gallery-600 transition-colors">
          {event.title}
        </h3>

        <div className="flex items-center gap-2 mt-1 text-xs text-stone-500">
          <UserIcon className="w-3 h-3" />
          <span>{event.artistName}</span>
        </div>

        {event.description && (
          <p className="text-xs text-stone-400 mt-2 line-clamp-2">{event.description}</p>
        )}

        <div className="flex items-center gap-3 mt-3 pt-2 border-t border-stone-100">
          {isUpcoming ? (
            <>
              <div className="flex items-center gap-1 text-xs text-stone-500">
                <CalendarIcon className="w-3.5 h-3.5" />
                <span>{formatDateSafe(event.scheduledStart, 'MMM dd')}</span>
              </div>
              <div className="flex items-center gap-1 text-xs text-stone-500">
                <ClockIcon className="w-3.5 h-3.5" />
                <span>{formatDateSafe(event.scheduledStart, 'h:mm a')}</span>
              </div>
              <div className="text-xs text-stone-400 ml-auto">
                {getTimeRemaining(event.scheduledStart)}
              </div>
            </>
          ) : isLive ? (
            <div className="flex items-center gap-1 text-xs text-red-500">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
              LIVE NOW
            </div>
          ) : (
            <div className="text-xs text-stone-400">
              {getEndedTime(event.actualEnd ?? null)}
            </div>
          )}
        </div>
      </div>
    </Link>
  )
}