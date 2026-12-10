"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./fullscreenButton.module.css";

export function FullscreenButton({allowFallback=false}:{allowFallback?:boolean}={}) {
 const button=useRef<HTMLButtonElement>(null);
 useEffect(()=>{const root=button.current?.closest("main");return()=>{if(root)delete root.dataset.galleryFullscreen;};},[]);
  const [active, setActive] = useState(false);
  const [supported, setSupported] = useState(false);

  useEffect(() => {
    setSupported(Boolean(document.fullscreenEnabled && document.documentElement.requestFullscreen));
    const sync = () => setActive(Boolean(document.fullscreenElement));
    sync();
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);

  const toggle = async () => {
    const root=button.current?.closest("main");
    const focus=()=>{if(root){root.dataset.galleryFullscreen="true";setActive(true);}};
    if(root?.dataset.galleryFullscreen==="true"){delete root.dataset.galleryFullscreen;setActive(false);return;}
    try {
      if(document.fullscreenElement)await document.exitFullscreen();
      else if(supported)await document.documentElement.requestFullscreen();
      else if(allowFallback)focus();
    }catch{if(allowFallback)focus();}
  };

  if (!supported&&!allowFallback) return null;

  return (
    <button ref={button} className={styles.button} type="button" onClick={toggle} aria-label={active ? "Exit fullscreen" : "Enter fullscreen"}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d={active ? "M9 9H4V4M15 9h5V4M15 15h5v5M9 15H4v5" : "M9 4H4v5M15 4h5v5M20 15v5h-5M9 20H4v-5"} />
      </svg>
    </button>
  );
}
