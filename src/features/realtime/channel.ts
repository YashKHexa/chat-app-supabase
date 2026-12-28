import type { RealtimeChannel, RealtimeChannelOptions } from '@supabase/supabase-js'
import { supabase } from '../../lib/supabase'

/** Channels that are still being closed, by topic. */
const closing = new Map<string, Promise<unknown>>()

/**
 * Joins a private channel and returns a function that leaves it.
 *
 * `onJoined` runs on every join, including after a lost connection. Broadcasts sent while the
 * client was away are gone, so callers use it to fetch what they missed.
 */
export function joinChannel(
  topic: string,
  {
    config,
    setup,
    onJoined,
  }: {
    config?: RealtimeChannelOptions['config']
    setup: (channel: RealtimeChannel) => void
    onJoined?: (channel: RealtimeChannel) => void
  },
): () => void {
  let left = false
  let channel: RealtimeChannel | undefined

  void (async () => {
    // Supabase returns the existing channel for a topic until it has fully closed, and a channel
    // cannot be subscribed twice. Wait for the old one first.
    await closing.get(topic)
    await supabase.realtime.setAuth()
    if (left) return
    channel = supabase.channel(topic, { config: { ...config, private: true } })
    setup(channel)
    channel.subscribe((status) => {
      if (status === 'SUBSCRIBED' && !left) onJoined?.(channel!)
    })
  })()

  return () => {
    left = true
    if (!channel) return
    const done = supabase.removeChannel(channel).finally(() => {
      if (closing.get(topic) === done) closing.delete(topic)
    })
    closing.set(topic, done)
  }
}
