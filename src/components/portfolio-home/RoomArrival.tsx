"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import styles from "./portfolioHome.module.css";

/** One curtain for every internal page change, including button-driven navigation. */
export function RoomArrival(){
 const pathname=usePathname(),router=useRouter(),previous=useRef(pathname),busy=useRef(false),menuJourney=useRef(false),timer=useRef<ReturnType<typeof setTimeout>|null>(null);
 const [phase,setPhase]=useState<"idle"|"out"|"in">("idle");
 useEffect(()=>{
  const navigate=(href:string,fromMenu=false)=>{
   if(busy.current)return;
   const url=new URL(href,window.location.href);
   if(url.origin!==location.origin||url.pathname===location.pathname)return;
   if(matchMedia("(prefers-reduced-motion: reduce)").matches){router.push(href);return;}
   busy.current=true;menuJourney.current=fromMenu;router.prefetch(href);document.documentElement.dataset.sceneJourney=fromMenu?"menu":location.pathname==="/"?"depart":"page";document.documentElement.dataset.roomReturn=url.pathname==="/"?"true":"false";setPhase("out");
   timer.current=setTimeout(()=>router.push(href),fromMenu?300:location.pathname==="/"?800:450);
  };
  let downX=0,downY=0,dragged=false;
  const down=(event:PointerEvent)=>{downX=event.clientX;downY=event.clientY;dragged=false;};
  const up=(event:PointerEvent)=>{dragged=Math.hypot(event.clientX-downX,event.clientY-downY)>8;};
  const click=(event:MouseEvent)=>{
   if((event.detail&&dragged)||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
   const a=(event.target as Element).closest<HTMLAnchorElement>("a[href]");
   if(!a||a.dataset.cinematicLink==="true"||a.hasAttribute("download")||(a.target&&a.target!=="_self"))return;
   const url=new URL(a.href);if(url.origin!==location.origin||url.pathname===location.pathname)return;
   event.preventDefault();navigate(url.pathname+url.search+url.hash);
  };
  const request=(event:Event)=>navigate((event as CustomEvent<string>).detail);
  const menuRequest=(event:Event)=>navigate((event as CustomEvent<string>).detail,true);
  document.addEventListener("click",click,true);document.addEventListener("pointerdown",down,true);document.addEventListener("pointerup",up,true);window.addEventListener("portfolio:navigate",request);window.addEventListener("portfolio:menu-navigate",menuRequest);
  return()=>{document.removeEventListener("click",click,true);document.removeEventListener("pointerdown",down,true);document.removeEventListener("pointerup",up,true);window.removeEventListener("portfolio:navigate",request);window.removeEventListener("portfolio:menu-navigate",menuRequest);if(timer.current)clearTimeout(timer.current);};
 },[router]);
 useLayoutEffect(()=>{
  if(previous.current===pathname)return;
  const returning=pathname==="/",fromMenu=menuJourney.current;menuJourney.current=false;previous.current=pathname;busy.current=false;document.documentElement.dataset.roomReturn=returning?"true":"false";document.documentElement.dataset.sceneJourney=fromMenu?"menu-arrive":returning?"return":"arrive";
  if(timer.current)clearTimeout(timer.current);
  if(matchMedia("(prefers-reduced-motion: reduce)").matches){delete document.documentElement.dataset.sceneJourney;setPhase("idle");return;}
  setPhase("in");timer.current=setTimeout(()=>{setPhase("idle");delete document.documentElement.dataset.sceneJourney;},fromMenu?350:550);
 },[pathname]);
 return phase!=="idle"?<div className={styles.routeCurtain} data-phase={phase} aria-hidden="true"/>:null;
}
