"use client";
import { useEffect, useState, type CSSProperties, type MouseEvent } from "react";
import Link from "next/link";
import { PortfolioImage } from "@/components/portfolio-image/PortfolioImage";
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
function choose(href:string,previous:string[]=[]){
 const pool=[...new Set(menuArtwork[href]??[])];
 const fresh=pool.filter(src=>!previous.includes(src));
 const candidates=[...fresh.sort(()=>Math.random()-.5),...pool.filter(src=>previous.includes(src)).sort(()=>Math.random()-.5)];
 return candidates.slice(0,3);
}
export function DesktopPauseMenu({open,activeHref,onClose}:{open:boolean;activeHref:string;onClose:()=>void}){
 const [art,setArt]=useState<Record<string,string[]>>({});
 useEffect(()=>{
  if(open)setArt(previous=>Object.fromEntries(sections.map(s=>[s.href,choose(s.href,previous[s.href])])));
 },[open]);
 const tilt=(event:MouseEvent<HTMLAnchorElement>)=>{
  const box=event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty("--rx",`${-(event.clientY-box.top-box.height/2)/box.height*12}deg`);
  event.currentTarget.style.setProperty("--ry",`${(event.clientX-box.left-box.width/2)/box.width*16}deg`);
 };
 const reset=(event:MouseEvent<HTMLAnchorElement>)=>{event.currentTarget.style.setProperty("--rx","0deg");event.currentTarget.style.setProperty("--ry","0deg");};
 const selected=(event:MouseEvent)=>{if(!event.metaKey&&!event.ctrlKey&&!event.shiftKey&&!event.altKey)onClose();};
 return <section className={styles.pause} data-open={open} role={open?"dialog":undefined} aria-modal={open?true:undefined} aria-label="Explore my world">
  <button className={styles.veil} aria-label="Resume page" onClick={onClose} tabIndex={open?0:-1}/>
  <div className={styles.content}>
   <div className={styles.heading}><h2>Explore my world.</h2></div>
   <nav className={styles.tiles} aria-label="Portfolio sections">{sections.map((section,index)=><Link key={section.href} className={styles.tile} href={section.href} data-section={section.href.slice(1)} style={{"--order":index} as CSSProperties} aria-current={activeHref===section.href?"page":undefined} onClick={selected} onMouseMove={tilt} onMouseLeave={reset}>
    <span className={styles.art} aria-hidden="true">{(art[section.href]??[]).map((src,layer)=><span className={styles.plane} data-layer={layer} key={src}><PortfolioImage src={src} alt="" fill sizes="280px"/></span>)}</span>
    <span className={styles.label}><strong>{section.title}</strong><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true"><path d="M5 19 19 5M5 5h14v14"/></svg></span>
   </Link>)}</nav>
   <footer className={styles.footer}><nav aria-label="More pages"><Link href="/" onClick={selected}>Home</Link><Link href="/about" onClick={selected}>About</Link><Link href="/contacts" onClick={selected}>Contacts</Link></nav><div><a href="https://t.me/screamdesign" target="_blank" rel="noopener noreferrer">Telegram ↗</a><a href="https://x.com/scream_vision" target="_blank" rel="noopener noreferrer">X ↗</a></div></footer>
  </div>
 </section>;
}
