"use client"

import { useRef, useState } from "react"
import { Play } from "lucide-react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import type { SiteContent } from "@/lib/content/schema"

export default function ElevatorPitch({ elevator }: { elevator: SiteContent["site"]["elevator"] }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [videoError, setVideoError] = useState(false)
  const [ready, setReady] = useState(false)

  const toggle = async () => {
    const video = videoRef.current
    if (!video) return
    try {
      if (isPlaying) {
        video.pause()
        setIsPlaying(false)
      } else {
        await video.play()
        setIsPlaying(true)
      }
    } catch {
      setVideoError(true)
    }
  }

  return (
    <section id="elevator-pitch" className="py-20 relative overflow-hidden scroll-mt-20">
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-b from-background via-black/90 to-background z-10"></div>
      </div>
      <div className="container mx-auto px-6 md:px-8 lg:px-12 max-w-6xl relative z-10">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-white">
            {elevator.heading} <span className="text-primary">{elevator.headingAccent}</span>
          </h2>
          <div className="w-20 h-1 bg-primary mx-auto mt-4 rounded"></div>
          <p className="text-gray-300 mt-6 max-w-2xl mx-auto">{elevator.intro}</p>
        </div>

        <div className="relative max-w-4xl mx-auto rounded-xl overflow-hidden shadow-2xl border-4 border-primary">
          <div className="aspect-video bg-black relative">
            {videoError ? (
              <div className="absolute inset-0 flex items-center justify-center bg-black/70 p-4 text-center">
                <div>
                  <p className="text-white mb-2">Video could not be loaded</p>
                  <p className="text-gray-400 text-sm">Please check back later or contact me for more information</p>
                </div>
              </div>
            ) : (
              <>
                {!isPlaying && (
                  <Image src={elevator.poster} alt="Video thumbnail" fill className="object-contain" />
                )}
                <video
                  ref={videoRef}
                  className="w-full h-full object-cover"
                  poster={elevator.poster}
                  playsInline
                  preload="metadata"
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                  onCanPlay={() => setReady(true)}
                  onError={() => setVideoError(true)}
                  onClick={toggle}
                >
                  <source src={elevator.videoSrc} type="video/mp4" />
                  Your browser does not support the video tag.
                </video>
                {!isPlaying && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-20 w-20 rounded-full bg-primary/80 hover:bg-primary text-white"
                      onClick={toggle}
                      disabled={!ready && !videoError}
                      aria-label="Play elevator pitch"
                    >
                      <Play className="h-10 w-10" />
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        <div className="text-center mt-8">
          <p className="text-gray-300 max-w-2xl mx-auto">{elevator.closing}</p>
          <div className="mt-4">
            <a href={elevator.ctaHref} className="inline-block px-6 py-3 bg-primary hover:bg-primary/90 text-white rounded-md">
              {elevator.ctaLabel}
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
