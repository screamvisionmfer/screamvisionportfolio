"use client";
import { useState } from "react";
import Link from "next/link";
import { IllustrationWorld } from "@/components/illustration-world/IllustrationWorld";
import type { Illustration } from "@/data/illustrations";
import { memes, memeUrl, memeText } from "@/data/memes";
import { useModalFocus } from "@/components/viewer-controls/useModalFocus";
import { ViewerClose } from "@/components/viewer-controls/ViewerClose";
import styles from "./memeGallery.module.css";

function MemePreview({art,index,total,onClose,onSwitch}:{art:Illustration;index:number;total:number;onClose:()=>void;onSwitch:(n:number)=>void}){
 const meme=memes.find(item=>item.id===art.id)!;
 const ref=useModalFocus<HTMLElement>(true);
 const [sharing,setSharing]=useState(false),[text,setText]=useState(memeText(meme)),[copied,setCopied]=useState(false);
 const url=memeUrl(meme.id);
 return <section ref={ref} className={styles.preview} role="dialog" aria-modal="true" aria-label={meme.title} data-ui onKeyDown={e=>{if(e.key==="Escape"){e.stopPropagation();if(sharing)setSharing(false);else onClose();}}}>
  <ViewerClose onClose={onClose}/>
  <div className={styles.media} key={meme.id}>{meme.kind==="video"?<video src={meme.src} poster={meme.poster} controls autoPlay playsInline preload="metadata"/>:<img src={meme.src} alt={meme.title}/>}</div>
  <div className={styles.caption}><span>{meme.title}</span><small>{index+1} / {total} · {meme.medium}</small></div>
  <nav className={styles.actions}><button onClick={()=>onSwitch(-1)} aria-label="Previous meme">←</button><a href={meme.src} download={`scream-vision-${meme.id}.${meme.kind==="video"?"mp4":"webp"}`}>DOWNLOAD ↓</a><button onClick={()=>{setText(memeText(meme));setSharing(true);}}>SHARE ↗</button><button onClick={()=>onSwitch(1)} aria-label="Next meme">→</button></nav>
  {sharing&&<div className={styles.share}><button className={styles.closeShare} onClick={()=>setSharing(false)} aria-label="Close share">×</button><h2>Send it to the timeline.</h2><label htmlFor="meme-post">Your post</label><textarea id="meme-post" value={text} onChange={e=>setText(e.target.value)} maxLength={240}/><p>A link with this meme’s preview is included. Download the file to attach it directly to your post.</p><div><a href={`https://x.com/intent/tweet?${new URLSearchParams({text,url})}`} target="_blank" rel="noopener noreferrer">OPEN IN X ↗</a><button onClick={async()=>{try{await navigator.clipboard.writeText(url);setCopied(true);}catch{setCopied(false);}}}>{copied?"COPIED":"COPY LINK"}</button></div></div>}
 </section>;
}
const renderPreview=(props:Parameters<typeof MemePreview>[0])=><MemePreview key={props.art.id} {...props}/>;
export function MemeGallery({initialId}:{initialId?:string}){
 const [category,setCategory]=useState("all"),[kind,setKind]=useState("all");
 const items=memes.filter(m=>(category==="all"||(category==="together"?m.characters.length===2:m.characters.includes(category)))&&(kind==="all"||m.kind===kind));
 const initial=initialId?items.findIndex(m=>m.id===initialId):-1;
 const toolbar=<div className={styles.filters} data-ui><Link href="/playground" aria-label="Back to Playground">←</Link><nav aria-label="Characters">{[["all","All"],["bobo","Bobo"],["groyper","Groyper"],["together","Together"]].map(([value,label])=><button key={value} aria-pressed={category===value} onClick={()=>setCategory(value)}>{label}</button>)}</nav><select aria-label="Media type" value={kind} onChange={e=>setKind(e.target.value)}><option value="all">All media</option><option value="image">Images</option><option value="video">Videos</option></select></div>;
 return <div className={styles.gallery}><IllustrationWorld key={category+kind} items={items} title="Memes by AI" storageKey="meme-gallery-v1" toolbar={toolbar} initialSelected={initial>=0?initial:null} renderPreview={renderPreview}/></div>;
}
