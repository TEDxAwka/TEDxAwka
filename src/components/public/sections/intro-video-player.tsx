"use client";

import { Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";

export function IntroVideoPlayer({ src }: { src: string }) {
  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const pausedByViewerRef = useRef(false);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const frame = frameRef.current;
    const video = videoRef.current;
    if (!frame || !video) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (!pausedByViewerRef.current) {
            void video.play().catch(() => undefined);
          }
        } else {
          pausedByViewerRef.current = false;
          video.pause();
        }
      },
      { threshold: 0.5 },
    );

    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

  function togglePlayback() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      pausedByViewerRef.current = false;
      void video.play().catch(() => undefined);
    } else {
      pausedByViewerRef.current = true;
      video.pause();
    }
  }

  function toggleMute() {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setMuted(video.muted);
  }

  function handleVideoKeyDown(event: KeyboardEvent<HTMLVideoElement>) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      togglePlayback();
    }
  }

  return (
    <div
      className="intro-player"
      ref={frameRef}
    >
      <video
        ref={videoRef}
        className="intro-player-video"
        src={src}
        playsInline
        loop
        muted
        preload="metadata"
        controlsList="nodownload noremoteplayback"
        disablePictureInPicture
        onContextMenu={(event) => event.preventDefault()}
        onClick={togglePlayback}
        onKeyDown={handleVideoKeyDown}
        tabIndex={0}
        aria-label="TEDxAwka introduction video"
      />
      <div className="intro-player-audio">
        <button
          className="intro-player-mute"
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            toggleMute();
          }}
          aria-label={muted ? "Turn video sound on" : "Mute video"}
        >
          {muted ? <VolumeX aria-hidden="true" /> : <Volume2 aria-hidden="true" />}
        </button>
      </div>
    </div>
  );
}
