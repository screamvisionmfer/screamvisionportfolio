"use client";
import { useEffect, useRef, useState, type PointerEvent, type MouseEvent } from "react";
import Link from "next/link";
import { SiteNav } from "@/components/site-nav/SiteNav";
import { haptic } from "@/components/haptics/haptics";
import { memes } from "@/data/memes";
import styles from "./categoryHub.module.css";

const stillMemes=memes.filter(m=>m.kind==="image");
const motionMemes=memes.filter(m=>m.kind==="video");
export function Playground(){
 const [entering,setEntering]=useState(false);
 const [selection,setSelection]=useState<{stills:typeof memes;motion:typeof memes[number];pages:number[]}|null>(null);
 useEffect(()=>{
  let previous:{ids?:string[];motion?:string;pages?:number[]}={};
  try{previous=JSON.parse(sessionStorage.getItem("playground-scenes-v2")??"{}");}catch{}
  const shuffle=<T,>(input:T[])=>{const out=[...input];for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;};
  const fresh=stillMemes.filter(m=>!previous.ids?.includes(m.id));
  const stills=shuffle(fresh.length>=3?fresh:stillMemes).slice(0,3);
  const choices=motionMemes.filter(m=>m.id!==previous.motion);
  const motion=choices[Math.floor(Math.random()*choices.length)]??motionMemes[0];
  const pages=shuffle(Array.from({length:28},(_,i)=>i+2).filter(n=>!previous.pages?.includes(n))).slice(0,2);
  setSelection({stills,motion,pages});
  try{sessionStorage.setItem("playground-scenes-v2",JSON.stringify({ids:stills.map(m=>m.id),motion:motion.id,pages}));}catch{}
 },[]);
 const hubMemes=selection?.stills;
 const motionMeme=selection?.motion;
 const timer=useRef<ReturnType<typeof setTimeout>|null>(null);
 useEffect(()=>()=>{if(timer.current)clearTimeout(timer.current);},[]);
 const move=(event:PointerEvent<HTMLAnchorElement>)=>{
  if(event.pointerType!=="mouse"||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  const r=event.currentTarget.getBoundingClientRect(),x=(event.clientX-r.left)/r.width-.5,y=(event.clientY-r.top)/r.height-.5;
  event.currentTarget.style.setProperty("--rx",`${-y*10}deg`);event.currentTarget.style.setProperty("--ry",`${x*16}deg`);
  event.currentTarget.style.setProperty("--px",`${(x+.5)*100}%`);event.currentTarget.style.setProperty("--py",`${(y+.5)*100}%`);
 };
 const leave=(event:PointerEvent<HTMLAnchorElement>)=>{event.currentTarget.style.setProperty("--rx","0deg");event.currentTarget.style.setProperty("--ry","0deg");};
 const enter=(event:MouseEvent<HTMLAnchorElement>,href:string)=>{
  if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  event.preventDefault();if(entering)return;haptic("select");setEntering(true);
  timer.current=setTimeout(()=>window.dispatchEvent(new CustomEvent("portfolio:navigate",{detail:href})),matchMedia("(prefers-reduced-motion: reduce)").matches?0:450);
 };
 return <main className={styles.page} data-entering={entering}>
  <SiteNav/><div className={styles.ambient} aria-hidden="true"/>
  <section className={styles.hub}>
   <header className={styles.header}><h1>PLAYGROUND</h1><p>Stories, memes and visual experiments made with AI.</p></header>
   <div className={styles.chooser}>
    <Link href="/playground/groy-payne-honey-and-blood" className={styles.entry} data-kind="comics" onPointerMove={move} onPointerLeave={leave} onClick={e=>enter(e,"/playground/groy-payne-honey-and-blood")}>
     <span className={styles.scene} aria-hidden="true"><span className={styles.halo}/><span className={styles.layers}>
      <span className={styles.comicLeft}><img src={`/comics/groy-payne-01/${String(selection?.pages[0]??6).padStart(2,"0")}.webp`} alt=""/></span>
      <span className={styles.comicRight}><img src={`/comics/groy-payne-01/${String(selection?.pages[1]??12).padStart(2,"0")}.webp`} alt=""/></span>
      <span className={styles.book}><img src="/comics/groy-payne-01/01.webp" alt=""/><i/></span>
     </span></span>
     <span className={styles.label}><span><strong>Comics</strong><small>Groy Payne: Honey &amp; Blood</small></span><i aria-hidden="true">↗</i></span>
    </Link>
    <Link href="/playground/memes" className={styles.entry} data-kind="memes" onPointerMove={move} onPointerLeave={leave} onClick={e=>enter(e,"/playground/memes")}>
     <span className={styles.scene} aria-hidden="true"><span className={styles.halo}/><span className={styles.layers}>
      {hubMemes&&<><span className={styles.memeLeft}><img src={hubMemes[0].poster} alt=""/></span>
      <span className={styles.memeBack}><img src={hubMemes[2].poster} alt=""/></span>
      <span className={styles.memeRight}><img src={hubMemes[1].poster} alt=""/></span>
      <span className={styles.memeMotion}><video key={motionMeme?.id} src={motionMeme?.src} poster={motionMeme?.poster} muted loop autoPlay playsInline preload="metadata" disablePictureInPicture/></span></>}
     </span></span>
     <span className={styles.label}><span><strong>Memes</strong><small>Off the timeline. Into the world.</small></span><i aria-hidden="true">↗</i></span>
    </Link>
   </div>
  </section>
 </main>;
}
