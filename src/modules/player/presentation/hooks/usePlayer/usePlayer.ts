// Modules
import { Track } from '@/core'

// Services
import { addBookmark, addToQueue, clearQueue, next, pause, play, playAt, playNext, playerState, playQueue, playShuffled, previewVolume, previous, removeBookmark, removeFromQueue, seek, setVolume, stop, toggleRepeat, toggleShuffle } from '../../../domain/services/playerService/playerService'

// Third-Party Libs
import { useSnapshot } from 'valtio'


const upcomingIndex = (index: number, length: number, isRepeatOn: boolean) => {
  if (index < length - 1) {
    return index + 1
  }

  return isRepeatOn ? 0 : undefined
}

export function usePlayer() {
  const snap = useSnapshot(playerState)
  const track = snap.track
  const nextIndex = upcomingIndex(snap.queueIndex, snap.queue.length, snap.isRepeatOn)
  // eslint-disable-next-line no-restricted-syntax -- Index 0 is a real next track.
  const isNextEnabled = nextIndex !== undefined
  const bookmarks = track ? snap.bookmarks.filter((bookmark) => bookmark.trackId === track.id) : []

  function handlePlay() {
    return play().catch(() => {
      return undefined
    })
  }

  function handlePause() {
    pause()
  }

  function handleStop() {
    return stop().catch(() => {
      return undefined
    })
  }

  function handleSeek(position: number) {
    return seek(position).catch(() => {
      return undefined
    })
  }

  function handleNext() {
    return next().catch(() => {
      return undefined
    })
  }

  function handlePrevious() {
    return previous().catch(() => {
      return undefined
    })
  }

  function handlePlayAt(index: number) {
    return playAt(index).catch(() => {
      return undefined
    })
  }

  function handlePlayQueue(tracks: readonly Track[], index: number, title: string, position?: number, sourceId?: string) {
    return playQueue([...tracks], index, title, position, sourceId).catch(() => {
      return undefined
    })
  }

  function handlePlayShuffled(tracks: readonly Track[], title: string, sourceId?: string) {
    return playShuffled([...tracks], title, sourceId).catch(() => {
      return undefined
    })
  }

  function handlePreviewVolume(volume: number) {
    previewVolume(volume)
  }

  function handleVolume(volume: number) {
    setVolume(volume)
  }

  function handleShuffle() {
    toggleShuffle()
  }

  function handleRepeat() {
    toggleRepeat()
  }

  function handleBookmark() {
    addBookmark()
  }

  function handleRemoveBookmark(id: string) {
    removeBookmark(id)
  }

  function handlePlayNext(track: Track) {
    playNext(track)
  }

  function handleAddToQueue(track: Track) {
    addToQueue(track)
  }

  function handleRemoveFromQueue(indices: number[]) {
    removeFromQueue(indices)
  }

  function handleClearQueue() {
    clearQueue()
  }

  return {
    playbackState: snap.playbackState,
    hasTrack: Boolean(track),
    track,
    queue: snap.queue,
    queueIndex: snap.queueIndex,
    trackStep: snap.trackStep,
    queueTitle: snap.queueTitle,
    queueSourceId: snap.queueSourceId,
    volume: snap.volume,
    isShuffleOn: snap.isShuffleOn,
    isRepeatOn: snap.isRepeatOn,
    isNextEnabled,
    nextIndex,
    bookmarks,
    allBookmarks: snap.bookmarks,
    play: handlePlay,
    pause: handlePause,
    stop: handleStop,
    seek: handleSeek,
    next: handleNext,
    previous: handlePrevious,
    playAt: handlePlayAt,
    playQueue: handlePlayQueue,
    playShuffled: handlePlayShuffled,
    previewVolume: handlePreviewVolume,
    setVolume: handleVolume,
    toggleShuffle: handleShuffle,
    toggleRepeat: handleRepeat,
    addBookmark: handleBookmark,
    removeBookmark: handleRemoveBookmark,
    playNext: handlePlayNext,
    addToQueue: handleAddToQueue,
    removeFromQueue: handleRemoveFromQueue,
    clearQueue: handleClearQueue,
  }
}
