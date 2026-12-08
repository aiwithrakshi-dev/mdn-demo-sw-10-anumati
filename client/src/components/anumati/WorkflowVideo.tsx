// Designed and developed by MyDesignNexus — https://www.mydesignnexus.in/

import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  CircleCheck,
  FileUp,
  Pause,
  Play,
  ScanLine,
  Volume2,
  VolumeX,
} from "lucide-react";
import { Link } from "react-router-dom";
import "./WorkflowVideo.css";

const chapters = [
  {
    label: "Upload your drawing",
    detail: "Import the sample DXF and read its plan data.",
    time: 0,
    icon: FileUp,
  },
  {
    label: "Understand the finding",
    detail: "See the rear setback, its clause and the required fix.",
    time: 18,
    icon: ScanLine,
  },
  {
    label: "Fix it. Check again.",
    detail: "Correct the plan value and verify the rear setback passes.",
    time: 20,
    icon: CircleCheck,
  },
];

export default function WorkflowVideo() {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const userPaused = useRef(false);
  const systemPause = useRef(false);
  const [inView, setInView] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const [allowAutoplay, setAllowAutoplay] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [activeChapter, setActiveChapter] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setAllowAutoplay(!preference.matches);
    const updateVisibility = () => setPageVisible(!document.hidden);
    updatePreference();
    updateVisibility();
    preference.addEventListener("change", updatePreference);
    document.addEventListener("visibilitychange", updateVisibility);
    const observer = new IntersectionObserver(
      entries => setInView(entries[0]?.isIntersecting ?? false),
      { threshold: 0.2 }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => {
      observer.disconnect();
      preference.removeEventListener("change", updatePreference);
      document.removeEventListener("visibilitychange", updateVisibility);
    };
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (allowAutoplay && inView && pageVisible && !userPaused.current) {
      void video.play().catch(() => {
        // Browser autoplay restrictions leave the native play control available.
      });
    } else if ((!allowAutoplay || !inView || !pageVisible) && !video.paused) {
      systemPause.current = true;
      video.pause();
    }
  }, [allowAutoplay, inView, pageVisible]);

  function togglePlayback() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      userPaused.current = false;
      void video.play().catch(() => {});
    } else {
      userPaused.current = true;
      video.pause();
    }
  }

  function jumpTo(time: number) {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = time;
    userPaused.current = false;
    void video.play().catch(() => {});
  }

  function toggleSound() {
    const next = !soundEnabled;
    setSoundEnabled(next);
    if (videoRef.current) videoRef.current.muted = !next;
  }

  return (
    <section
      ref={sectionRef}
      className="workflow-video"
      aria-labelledby="workflow-video-title"
    >
      <div className="workflow-video__heading">
        <div>
          <span className="eyebrow">SEE ANUMATI IN ACTION</span>
          <h2 id="workflow-video-title">
            From drawing to a clearer next step.
          </h2>
          <p id="workflow-video-description">
            A real DXF upload. A clause-backed finding. A corrected rear
            setback. See the workflow in 30 seconds. The recording starts muted;
            opt in to hear its narration.
          </p>
        </div>
        <Link className="text-link" to="/app/projects">
          Try a sample project{" "}
          <ArrowUpRight size={16} strokeWidth={1.5} aria-hidden="true" />
        </Link>
      </div>

      <div className="workflow-video__frame">
        <div className="workflow-video__bar">
          <span className="mono">
            <span className="workflow-video__dot" aria-hidden="true" /> RECORDED
            PRODUCT WALKTHROUGH
          </span>
          <span className="workflow-video__duration mono">
            00:30 <span aria-hidden="true">/</span> DXF → CHECK → FIX
          </span>
          {!failed && (
            <button
              className="workflow-video__play"
              type="button"
              onClick={togglePlayback}
              aria-label={
                playing ? "Pause walkthrough video" : "Play walkthrough video"
              }
            >
              {playing ? (
                <Pause size={16} strokeWidth={1.5} aria-hidden="true" />
              ) : (
                <Play size={16} strokeWidth={1.5} aria-hidden="true" />
              )}
              {playing ? "Pause" : "Play"}
            </button>
          )}
          {!failed && (
            <button
              className="workflow-video__sound"
              type="button"
              onClick={toggleSound}
              aria-pressed={soundEnabled}
              aria-label={
                soundEnabled
                  ? "Mute walkthrough audio"
                  : "Turn walkthrough sound on"
              }
              title={
                soundEnabled
                  ? "Mute walkthrough audio"
                  : "Turn walkthrough sound on"
              }
            >
              {soundEnabled ? (
                <Volume2 size={16} strokeWidth={1.5} aria-hidden="true" />
              ) : (
                <VolumeX size={16} strokeWidth={1.5} aria-hidden="true" />
              )}
              {soundEnabled ? "Sound on" : "Sound off"}
            </button>
          )}
        </div>
        {failed ? (
          <div className="workflow-video__error" role="status">
            <p>
              The walkthrough could not load. You can open the video directly or
              explore a sample project.
            </p>
            <a className="btn" href="/videos/anumati-workflow-30s.mp4">
              Open recorded walkthrough
            </a>
          </div>
        ) : (
          <video
            ref={videoRef}
            className="workflow-video__media"
            width={1280}
            height={800}
            autoPlay={
              allowAutoplay && inView && pageVisible && !userPaused.current
            }
            muted={!soundEnabled}
            loop
            playsInline
            controls
            preload="metadata"
            poster="/videos/anumati-workflow-poster.jpg"
            aria-label="30-second Anumati DXF plan-check walkthrough"
            aria-describedby="workflow-video-description workflow-video-note"
            onPlay={() => {
              userPaused.current = false;
              setPlaying(true);
            }}
            onPause={() => {
              if (systemPause.current) systemPause.current = false;
              else userPaused.current = true;
              setPlaying(false);
            }}
            onVolumeChange={event =>
              setSoundEnabled(!event.currentTarget.muted)
            }
            onError={() => setFailed(true)}
            onTimeUpdate={event => {
              const time = event.currentTarget.currentTime;
              setActiveChapter(
                time >= chapters[2].time ? 2 : time >= chapters[1].time ? 1 : 0
              );
            }}
          >
            <source
              src="/videos/anumati-workflow-30s.mp4"
              type="video/mp4"
              onError={() => setFailed(true)}
            />
            <track
              kind="captions"
              src="/videos/anumati-workflow-en.vtt"
              srcLang="en"
              label="English"
              default
            />
            Your browser does not support embedded video.{" "}
            <a href="/videos/anumati-workflow-30s.mp4">
              Download the 30-second walkthrough.
            </a>
          </video>
        )}
      </div>

      <div
        className="workflow-video__chapters"
        aria-label="Walkthrough chapters"
      >
        {chapters.map(({ label, detail, time, icon: Icon }, index) => (
          <button
            key={label}
            type="button"
            onClick={() => jumpTo(time)}
            disabled={failed}
            aria-label={`Watch: ${label}`}
            aria-current={activeChapter === index ? "step" : undefined}
          >
            <Icon size={20} strokeWidth={1.5} aria-hidden="true" />
            <span>
              <strong>{label}</strong>
              <small>{detail}</small>
            </span>
            <span className="mono workflow-video__timestamp">
              0:{String(time).padStart(2, "0")}
            </span>
          </button>
        ))}
      </div>

      <div className="workflow-video__notes">
        <p id="workflow-video-note">
          Playback starts muted and loops; choose “Turn walkthrough sound on” to
          hear the narration. Reduced-motion settings switch autoplay off. This
          sample is a pre-check, never an approval.
        </p>
        <details>
          <summary>Read the walkthrough</summary>
          <p>
            Anumati, by My Design Nexus. Upload a DXF drawing. Anumati reads its
            plan geometry. Run checks against the sample rule pack. The rear
            setback fails. Enter 1.50 metres for the rear setback. Save the plan
            value, then check again. This is not CAD editing. Checks pass.
          </p>
        </details>
        <a
          href="/videos/anumati-feature-tour.mp4"
          target="_blank"
          rel="noreferrer"
        >
          Watch the full narrated feature tour
        </a>
      </div>
    </section>
  );
}
