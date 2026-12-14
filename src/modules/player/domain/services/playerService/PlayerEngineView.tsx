// React
import { useEffect, useRef, useSyncExternalStore } from 'react'
import { StyleSheet, View } from 'react-native'

// Services
import { detachEngine, engineToken, noteEngineEnded, noteEngineError, noteEnginePause, noteEnginePlaying, noteEnginePosition, noteEngineReady, noteEngineWaiting, playbackGraph, subscribeEngine } from './playerService'

// Third-Party Libs
import { Audio, AudioTagHandle } from 'react-native-audio-api'


const tagVolume = 1

function sourceFromToken(token: string) {
  const split = token.indexOf('\n')

  if (split < 0) {
    return ''
  }

  return token.slice(split + 1)
}

export function PlayerEngineView() {
  // loadSession runs before this view mounts, so the source lives outside React.
  const token = useSyncExternalStore(subscribeEngine, engineToken, engineToken)
  const source = sourceFromToken(token)
  const audioRef = useRef<AudioTagHandle | null>(null)
  const graph = playbackGraph()

  useEffect(() => {
    return () => {
      detachEngine()
    }
  }, [])

  function handleLoad() {
    const handle = audioRef.current

    if (!handle) {
      return
    }

    noteEngineReady(handle)
  }

  function handlePosition(seconds: number) {
    noteEnginePosition(seconds)
  }

  function handleEnded() {
    noteEngineEnded()
  }

  function handlePause() {
    noteEnginePause()
  }

  function handlePlaying() {
    noteEnginePlaying()
  }

  function handleWaiting() {
    noteEngineWaiting()
  }

  function handleError() {
    noteEngineError()
  }

  if (!source) {
    return null
  }

  return (
    <View pointerEvents="none" style={styles.host}>
      <Audio
        key={token}
        ref={audioRef}
        autoPlay={false}
        context={graph.context}
        source={source}
        volume={tagVolume}
        onEnded={handleEnded}
        onError={handleError}
        onLoad={handleLoad}
        onPause={handlePause}
        onPlaying={handlePlaying}
        onPositionChange={handlePosition}
        onWaiting={handleWaiting}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  host: {
    height: 0,
    overflow: 'hidden',
    width: 0,
  },
})
