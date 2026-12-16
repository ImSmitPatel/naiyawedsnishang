import { useCallback, useEffect, useRef, useState } from 'react'
import track from '../assets/music/background.mp3'

const VOLUME = 0.55
const FADE_SECONDS = 1.2
const BLEND_SECONDS = 1.5
const QUIET = 0.01

/** Plays the track for ever, blending its end into its beginning so the repeat is not heard. */
function loopOf(context, audio) {
  const { sampleRate, numberOfChannels, length } = audio
  const channels = Array.from({ length: numberOfChannels }, (_, c) => audio.getChannelData(c))
  const audible = (i) => channels.some((data) => Math.abs(data[i]) > QUIET)
  let start = 0
  let end = length - 1
  while (start < end && !audible(start)) start++
  while (end > start && !audible(end)) end--
  const blend = Math.min(Math.round(BLEND_SECONDS * sampleRate), Math.floor((end - start) / 3))
  for (const data of channels) {
    for (let i = 0; i < blend; i++) {
      const k = ((i / blend) * Math.PI) / 2
      const at = end - blend + i
      data[at] = data[at] * Math.cos(k) + data[start + i] * Math.sin(k)
    }
  }
  const source = context.createBufferSource()
  source.buffer = audio
  source.loop = true
  source.loopStart = (start + blend) / sampleRate
  source.loopEnd = end / sampleRate
  return { source, offset: start / sampleRate }
}

/**
 * Background music. Browsers only allow sound after a tap, so the guest's first tap anywhere on the
 * page starts it. From then on only the button (`toggle`) turns it off and on.
 */
export function useMusic() {
  const [playing, setPlaying] = useState(false)
  const wanted = useRef(false)
  const touched = useRef(false)
  const player = useRef(null)
  const download = useRef(null)

  const fetchTrack = useCallback(() => {
    download.current ??= fetch(track).then((response) => {
      if (!response.ok) throw new Error(`Music: ${response.status}`)
      return response.arrayBuffer()
    })
    return download.current
  }, [])

  // Have it ready for the first tap.
  useEffect(() => {
    fetchTrack().catch(() => (download.current = null))
  }, [fetchTrack])

  const fadeTo = (volume, from) => {
    const { context, gain } = player.current
    gain.gain.cancelScheduledValues(context.currentTime)
    if (from !== undefined) gain.gain.setValueAtTime(from, context.currentTime)
    gain.gain.setTargetAtTime(volume, context.currentTime, FADE_SECONDS / 3)
  }

  const play = useCallback(async () => {
    wanted.current = true
    setPlaying(true)
    try {
      if (!player.current) {
        // Created and resumed before any waiting, while the tap still counts.
        const context = new AudioContext()
        const gain = context.createGain()
        gain.gain.value = 0
        gain.connect(context.destination)
        player.current = { context, gain }
        context.resume()
        const audio = await context.decodeAudioData(await fetchTrack())
        const { source, offset } = loopOf(context, audio)
        source.connect(gain)
        source.start(0, offset)
      } else if (!document.hidden) {
        player.current.context.resume()
      }
      if (wanted.current) fadeTo(VOLUME)
    } catch {
      // No music is better than a broken invitation; the button can try again.
      player.current?.context.close()
      player.current = null
      download.current = null
      wanted.current = false
      setPlaying(false)
    }
  }, [fetchTrack])

  const toggle = useCallback(() => {
    touched.current = true
    if (!wanted.current) return play()
    wanted.current = false
    setPlaying(false)
    if (!player.current) return
    fadeTo(0)
    setTimeout(() => wanted.current || player.current?.context.suspend(), FADE_SECONDS * 1500)
  }, [play])

  useEffect(() => {
    const onFirstClick = () => {
      document.removeEventListener('click', onFirstClick)
      // The button has already had its say.
      if (!touched.current) play()
    }
    document.addEventListener('click', onFirstClick)
    return () => document.removeEventListener('click', onFirstClick)
  }, [play])

  // Silent while the guest is in another app or tab.
  useEffect(() => {
    const onChange = () => {
      if (!player.current) return
      const { context } = player.current
      if (document.hidden) {
        context.suspend()
      } else if (wanted.current) {
        // Come back softly, not at full volume in the middle of a note.
        fadeTo(VOLUME, 0)
        context.resume()
      }
    }
    document.addEventListener('visibilitychange', onChange)
    return () => {
      document.removeEventListener('visibilitychange', onChange)
      player.current?.context.close()
      player.current = null
    }
  }, [])

  return { playing, toggle }
}
