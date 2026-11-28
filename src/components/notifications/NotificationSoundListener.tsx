"use client";

import { useEffect } from "react";

export function playNotificationAudio(soundPath?: string) {
  try {
    const savedSound = localStorage.getItem("jjs-notification-sound") || "/sounds/cuan.wav";
    const soundToPlay = soundPath || savedSound;
    const audio = new Audio(soundToPlay);
    audio.volume = 1.0;
    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise.catch((err) => {
        // Autoplay may be restricted before first user interaction
        console.warn("Audio play prevented:", err);
      });
    }
  } catch (err) {
    console.error("Failed to play notification audio:", err);
  }
}

export function NotificationSoundListener() {
  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
      return;
    }

    const handleMessage = (event: MessageEvent) => {
      if (event.data && event.data.type === "PLAY_NOTIFICATION_SOUND") {
        playNotificationAudio(event.data.sound);
      }
    };

    navigator.serviceWorker.addEventListener("message", handleMessage);

    return () => {
      navigator.serviceWorker.removeEventListener("message", handleMessage);
    };
  }, []);

  return null;
}
