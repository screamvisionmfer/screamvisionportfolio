"use client";
import { useRef, useState, useEffect } from "react";
import { DistortionWave, type DistortionWaveHandle } from "distortion-waves";
import Link from "next/link";
import { IllustrationWorld } from "@/components/illustration-world/IllustrationWorld";
import type { Illustration } from "@/data/illustrations";
import { memes, type Meme, memeUrl, memeText } from "@/data/memes";
import { useModalFocus } from "@/components/viewer-controls/useModalFocus";
import { ViewerClose } from "@/components/viewer-controls/ViewerClose";
import styles from "./memeGallery.module.css";

function MemePreview({art,index,total,onClose,onSwitch,previous,next}:{art:Illustration;index:number;total:number;onClose:()=>void;onSwitch:(n:number)=>void;previous:Meme;next:Meme}){
 const meme=memes.find(item=>item.id===art.id)!;
 const ref=useModalFocus<HTMLElement>(true),video=useRef<HTMLVideoElement>(null),swipe=useRef<number|null>(null);
 const [sharing,setSharing]=useState(false),[text,setText]=useState(memeText(meme)),[copied,setCopied]=useState(false),[sound,setSound]=useState(false),[hoverSound,setHoverSound]=useState(false);
 const copyWave=useRef<DistortionWaveHandle>(null),copyButton=useRef<HTMLButtonElement>(null);
 const shareRef=useModalFocus<HTMLDivElement>(sharing);
 useEffect(()=>{setSound(false);setHoverSound(false);setSharing(false);setCopied(false);setText(memeText(meme));
  for(const item of [previous,next]){const image=new window.Image();image.src=item.kind==="video"?item.poster:item.src;void image.decode().catch(()=>{});}
 },[meme,previous,next]);
 const youtube=meme.youtubeId ? "https://youtu.be/"+meme.youtubeId : null;
 const url=memeUrl(meme.id);
 const audio=(enabled:boolean)=>{const player=video.current;if(!player)return;player.muted=!enabled;void player.play().catch(()=>{player.muted=true;setHoverSound(false);setSound(false);void player.play().catch(()=>{});});};
 return <section ref={ref} className={styles.preview} role="dialog" aria-modal="true" aria-label={meme.title} data-ui onKeyDown={e=>{if(e.key==="Escape"){e.stopPropagation();if(sharing)setSharing(false);else onClose();}}}>
  <ViewerClose onClose={onClose}/>
  <div className={styles.mediaRail} onTouchStart={e=>{if(e.touches.length===1)swipe.current=e.touches[0].clientX;}} onTouchEnd={e=>{if(swipe.current===null)return;const dx=e.changedTouches[0].clientX-swipe.current;swipe.current=null;if(Math.abs(dx)>55){e.preventDefault();onSwitch(dx<0?1:-1);}}}>
   <button className={styles.neighbor} aria-label="Previous meme" onClick={()=>onSwitch(-1)}><img src={previous.poster} alt=""/><span>←</span></button>
   <div className={styles.media} key={meme.id} onPointerEnter={e=>{if(e.pointerType==="mouse"){setHoverSound(true);audio(true);}}} onPointerLeave={()=>{setHoverSound(false);audio(sound);}}>
    {youtube?<iframe className={styles.player} title={meme.title} src={`https://www.youtube-nocookie.com/embed/${meme.youtubeId}?autoplay=1&mute=1&playsinline=1`} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/>:meme.kind==="video"?<video ref={video} src={meme.src} poster={meme.poster} muted={!(sound||hoverSound)} loop autoPlay playsInline preload="metadata"/>:<img src={meme.src} alt={meme.title}/>}
    {!youtube&&meme.kind==="video"&&<button className={styles.sound} aria-label={sound?"Mute video":"Enable sound"} aria-pressed={sound} onClick={()=>{setSound(!sound);audio(!sound);}}>{sound?"SOUND ON":"SOUND OFF"}</button>}
   </div>
   <button className={styles.neighbor} aria-label="Next meme" onClick={()=>onSwitch(1)}><img src={next.poster} alt=""/><span>→</span></button>
  </div>
  <div className={styles.caption}><span>{meme.title}</span><small>{index+1} / {total} · {meme.medium}</small></div>
  <nav className={styles.actions}><button className={styles.arrow} onClick={()=>onSwitch(-1)} aria-label="Previous meme">←</button>{youtube?<a href={youtube} target="_blank" rel="noopener noreferrer">YouTube ↗</a>:<a href={meme.src} download={`scream-vision-${meme.id}.${meme.kind==="video"?"mp4":"webp"}`}>Download</a>}<button onClick={()=>{setText(memeText(meme));setSharing(true);}}>Share</button><button className={styles.arrow} onClick={()=>onSwitch(1)} aria-label="Next meme">→</button></nav>
  {sharing&&<div ref={shareRef} className={styles.share} role="dialog" aria-modal="true" aria-label="Share meme" onKeyDown={e=>{e.stopPropagation();if(e.key==="Escape")setSharing(false);}}><button className={styles.closeShare} onClick={()=>setSharing(false)} aria-label="Close share">×</button><div className={styles.shareArt}><img src={meme.poster} alt=""/><span>READY FOR THE TIMELINE</span></div><div className={styles.shareForm}><p className={styles.eyebrow}>SHARE THIS MEME</p><h2>Make some noise.</h2><DistortionWave ref={copyWave} type="center" palette={{colors:[[1,.8,.12],[1,.5,.04],[1,.67,.08]],ahead:[1,.9,.3],behind:[1,.35,.03]}} style={{width:"100%"}}><div className={styles.postField}><label htmlFor="meme-post">Your post <span>{text.length} / 240</span></label><textarea id="meme-post" value={text} onChange={e=>setText(e.target.value)} maxLength={240}/></div></DistortionWave><p className={styles.shareHint}>{youtube?"Your post includes a link to the full video on this site.":"A preview link is included. To upload the image or video directly, download it first."}</p><div className={styles.shareButtons}><a href={`https://x.com/intent/tweet?${new URLSearchParams({text:text.trimEnd()+"\n\n"+url})}`} target="_blank" rel="noopener noreferrer">Post on X</a>{youtube?<a className={styles.shareDownload} href={youtube} target="_blank" rel="noopener noreferrer">YouTube ↗</a>:<a className={styles.shareDownload} href={meme.src} download={`scream-vision-${meme.id}.${meme.kind==="video"?"mp4":"webp"}`}>Download</a>}<button ref={copyButton} onClick={async()=>{try{await navigator.clipboard.writeText(url);setCopied(true);copyWave.current?.play({source:copyButton});}catch{setCopied(false);}}}>{copied?"Link copied":"Copy link"}</button></div></div></div>}
 </section>;
}
export function MemeGallery({initialId}:{initialId?:string}){
 const [category,setCategory]=useState("all"),[kind,setKind]=useState("all"),[filtersOpen,setFiltersOpen]=useState(false),[gearTurn,setGearTurn]=useState(0);
 const filtersRef=useRef<HTMLDivElement>(null),gear=useRef<HTMLButtonElement>(null);
 useEffect(()=>{if(!filtersOpen)return;const close=(e:PointerEvent)=>{if(!filtersRef.current?.contains(e.target as Node))setFiltersOpen(false);};const keys=(e:KeyboardEvent)=>{if(e.key==="Escape"){setFiltersOpen(false);gear.current?.focus();}};document.addEventListener("pointerdown",close);document.addEventListener("keydown",keys);return()=>{document.removeEventListener("pointerdown",close);document.removeEventListener("keydown",keys);};},[filtersOpen]);
 const items=memes.filter(m=>(category==="all"||(category==="together"?m.characters.length===2:m.characters.includes(category)))&&(kind==="all"||m.kind===kind));
 const initial=initialId?items.findIndex(m=>m.id===initialId):-1;
 const toolbar=<div ref={filtersRef} className={styles.filters} data-open={filtersOpen} data-ui><button ref={gear} className={styles.filterToggle} aria-expanded={filtersOpen} aria-controls="meme-filter-options" aria-label={filtersOpen?"Close filters":"Open filters"} onClick={()=>{setGearTurn(v=>v+90);setFiltersOpen(v=>!v);}}><svg style={{transform:`rotate(${gearTurn}deg)`}} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d="m9 3-.7 2.2-2 .9-2.1-.5-2 3.4 1.5 1.7v2.5L2.2 15l2 3.4 2.1-.5 2 .9L9 21h4l.7-2.2 2-.9 2.1.5 2-3.4-1.5-1.8v-2.5l1.5-1.7-2-3.4-2.1.5-2-.9L13 3Z"/><circle cx="11" cy="12" r="3.2"/></svg>{(category!=="all"||kind!=="all")&&<i/>}</button><Link href="/playground" aria-label="Back to Playground">←</Link><div id="meme-filter-options" className={styles.filterOptions}><nav aria-label="Characters">{[["all","All"],["bobo","Bobo"],["groyper","Groyper"],["together","Together"]].map(([value,label])=><button key={value} aria-pressed={category===value} onClick={()=>{setCategory(value);setFiltersOpen(false);}}>{label}</button>)}</nav><nav className={styles.types} aria-label="Media type">{[["all","Everything"],["image","Images"],["video","Motion"]].map(([value,label])=><button key={value} aria-pressed={kind===value} onClick={()=>{setKind(value);setFiltersOpen(false);}}>{label}</button>)}</nav></div></div>;
 return <div className={styles.gallery}><IllustrationWorld key={category+kind} items={items} title="Memes" storageKey="meme-gallery-v1" toolbar={toolbar} initialSelected={initial>=0?initial:null} renderPreview={props=><MemePreview {...props} previous={items[(props.index-1+items.length)%items.length]} next={items[(props.index+1)%items.length]}/>}/></div>;
}
