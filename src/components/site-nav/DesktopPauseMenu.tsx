"use client";
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import Link from "next/link";
import { PortalArtwork } from "@/components/portfolio-home/PortalArtwork";
import { menuArtwork } from "./menuArtwork";
import styles from "./desktopPauseMenu.module.css";

const sections=[
 {href:"/covers",title:"Covers"},
 {href:"/illustrations",title:"Illustrations"},
 {href:"/cards",title:"Card packs"},
 {href:"/collaborations",title:"Collaborations"},
 {href:"/collections",title:"Collections"},
 {href:"/playground",title:"Playground"},
];
function choose(href:string,previous?:string){const pool=menuArtwork[href]??[];const options=pool.filter(src=>src!==previous);return (options.length?options:pool)[Math.floor(Math.random()*(options.length||pool.length))];}
export function DesktopPauseMenu({open,activeHref,onClose}:{open:boolean;activeHref:string;onClose:()=>void}){
 const [art,setArt]=useState<Record<string,string>>({});
 const slot=useRef(0);
 useEffect(()=>{
  if(!open)return;
  setArt(previous=>Object.fromEntries(sections.map(s=>[s.href,choose(s.href,previous[s.href])])));
  slot.current=Math.floor(Math.random()*sections.length);
  const timer=setInterval(()=>{
   if(document.hidden||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
   const section=sections[slot.current%sections.length];slot.current++;
   setArt(previous=>({...previous,[section.href]:choose(section.href,previous[section.href])}));
  },1700);
  return()=>clearInterval(timer);
 },[open]);
 const selected=(event:MouseEvent)=>{if(!event.metaKey&&!event.ctrlKey&&!event.shiftKey&&!event.altKey)onClose();};
 return <section className={styles.pause} data-open={open} role={open?"dialog":undefined} aria-modal={open?true:undefined} aria-label="Explore my world">
  <button className={styles.veil} aria-label="Resume page" onClick={onClose} tabIndex={open?0:-1}/>
  <div className={styles.content}>
   <div className={styles.heading}><span><i/> PAUSED</span><h2>Explore my world.</h2><button onClick={onClose}>Resume <kbd>ESC</kbd></button></div>
   <nav className={styles.tiles} aria-label="Portfolio sections">{sections.map((section,index)=><Link key={section.href} className={styles.tile} href={section.href} data-section={section.href.slice(1)} style={{"--order":index} as CSSProperties} aria-current={activeHref===section.href?"page":undefined} onClick={selected}>
    <span className={styles.art} aria-hidden="true">{art[section.href]&&<PortalArtwork src={art[section.href]}/>}</span>
    <span className={styles.shade}/>
    <span className={styles.label}><strong>{section.title}</strong><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true"><path d="M5 19 19 5M5 5h14v14"/></svg></span>
   </Link>)}</nav>
   <footer className={styles.footer}><nav aria-label="More pages"><Link href="/" onClick={selected}>Home</Link><Link href="/about" onClick={selected}>About</Link><Link href="/contacts" onClick={selected}>Contacts</Link></nav><div><a href="https://t.me/screamdesign" target="_blank" rel="noopener noreferrer">Telegram ↗</a><a href="https://x.com/scream_vision" target="_blank" rel="noopener noreferrer">X ↗</a></div></footer>
  </div>
 </section>;
}
