"use client";

import { playgroundArtwork } from "@/data/playground-artwork";
import { PortfolioImage } from "@/components/portfolio-image/PortfolioImage";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import styles from "./siteNav.module.css";
import { DesktopPauseMenu } from "./DesktopPauseMenu";
import { MobileFocusMenu } from "./MobileFocusMenu";
import { useModalFocus } from "@/components/viewer-controls/useModalFocus";

// Add a section path and a local MP4/WebM here when briefing clips are ready.
const previewVideos:Record<string,string>={};

const primary = [
  { label: "Main", href: "/" },
  { label: "Covers", href: "/covers" },
  { label: "Illustrations", href: "/illustrations" },
  { label: "Cards", href: "/cards" },
  { label: "Collaborations", href: "/collaborations" },
  { label: "Collections", href: "/collections" },
  { label: "Playground", href: "/playground" },
];

export function SiteNav({ className = "" }: { className?: string }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [preview,setPreview]=useState("/");
  const [playgroundPreview,setPlaygroundPreview]=useState(playgroundArtwork[0]);
  useEffect(()=>{if(menuOpen&&preview==="/playground")setPlaygroundPreview(previous=>{const choices=playgroundArtwork.filter(src=>src!==previous);return choices[Math.floor(Math.random()*choices.length)]??previous;});},[menuOpen,preview]);
  const [mobile,setMobile]=useState(false);
  useEffect(()=>{const query=matchMedia("(max-width:800px)"),sync=()=>setMobile(query.matches);sync();query.addEventListener("change",sync);return()=>query.removeEventListener("change",sync);},[]);
  const menuFocus = useModalFocus<HTMLElement>(menuOpen);
  const activeHref = pathname.startsWith("/memes/") ? "/playground" : pathname.startsWith("/projects") ? "/covers" : pathname === "/" ? "/" : ["/about", "/contacts", ...primary.map((item) => item.href).filter((href) => href !== "/")].find((href) => pathname.startsWith(href));

  useEffect(() => setMenuOpen(false), [pathname]);
  useEffect(() => {
    document.documentElement.dataset.navigationOpen = String(menuOpen);
    window.dispatchEvent(new Event("portfolio:navigation"));
  }, [menuOpen]);
  useEffect(() => () => {
    delete document.documentElement.dataset.navigationOpen;
    window.dispatchEvent(new Event("portfolio:navigation"));
  }, []);
  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const close = (event: KeyboardEvent) => { if (event.key === "Escape") setMenuOpen(false); };
    window.addEventListener("keydown", close);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", close);
    };
  }, [menuOpen]);

  const allLinks = [...primary, { label: "About", href: "/about" }, { label: "Contacts", href: "/contacts" }];
  return (
    <header ref={menuFocus} className={`${styles.header} ${className}`} data-menu-open={menuOpen} data-mobile-focus={mobile} onKeyDown={(event) => { if (menuOpen) { event.stopPropagation(); if (event.key === "Escape") setMenuOpen(false); } }}>
      <Link className={styles.logo} href="/" aria-label="SCREAM VISION home"><Image className={styles.wordmark} src="/scream-logo.png" alt="" width={90} height={44} priority unoptimized /><Image className={styles.symbol} src="/scream-symbol.webp" alt="" width={48} height={48} priority unoptimized /></Link>
      <span className={styles.location}><i/> {primary.find(item=>item.href===activeHref)?.label??(activeHref==="/about"?"About":"Contacts")} <small>/ SCREAM VISION</small></span>
      <button className={styles.menuButton} type="button" aria-expanded={menuOpen} aria-controls="site-world-menu" aria-label={menuOpen ? "Close menu" : "Open menu"} onClick={() => {setPreview(activeHref??"/");setMenuOpen(value=>!value);}}>
        <span>{menuOpen?"RESUME":"MENU"}</span><i className={styles.menuGlyph} aria-hidden="true"/>
      </button>
      <div id="site-world-menu" className={styles.panel} inert={!menuOpen} aria-hidden={!menuOpen}>
        <button className={styles.backdrop} aria-label="Dismiss menu" inert={mobile} aria-hidden={mobile} onClick={()=>setMenuOpen(false)} tabIndex={menuOpen&&!mobile?0:-1}/>
        <div className={styles.menuContent} inert={mobile} role={menuOpen?"dialog":undefined} aria-modal={menuOpen?true:undefined} aria-label="World select">
          <div className={styles.menuHeading}><span><i/> PAUSED</span><h2>World select<span> /</span></h2><p>Where do you want to go?</p></div>
          <nav aria-label="Portfolio sections">
            {allLinks.map((item,index)=>{
              const active=activeHref===item.href;
              return <Link key={item.href} href={item.href} onPointerEnter={()=>setPreview(item.href)} onFocus={()=>setPreview(item.href)} onClick={()=>setMenuOpen(false)} aria-current={active?"page":undefined} className={active?styles.active:undefined} tabIndex={menuOpen?0:-1}><small>{String(index+1).padStart(2,"0")}</small><span>{item.href==="/"?"Home":item.label}</span><em>{active?"YOU ARE HERE":""}</em></Link>;
            })}
          </nav>
          <div className={styles.menuFooter}><a href="mailto:screamvisionmfer@gmail.com"> GET IN TOUCH</a><div><a href="https://t.me/screamdesign" target="_blank" rel="noopener noreferrer">TELEGRAM</a><a href="https://www.behance.net/jimmyscream" target="_blank" rel="noopener noreferrer">BEHANCE</a></div><p><span>CLICK / ENTER TO OPEN</span><span>ESC TO CLOSE</span></p></div>
        </div>
        <aside className={styles.preview} aria-label="Section preview"><div key={preview} className={styles.previewScreen}>{menuOpen&&previewVideos[preview]?<video src={previewVideos[preview]} autoPlay muted loop playsInline/>:<PortfolioImage src={preview==="/playground"?playgroundPreview:`/menu-previews/${preview==="/"?"room":preview.slice(1)}.webp`} alt={`${preview==="/"?"Home":preview.slice(1)} section preview`} fill sizes="(max-width:800px) 85vw, 48vw"/>}<span/></div><div className={styles.previewCaption}><span>SECTION PREVIEW</span><strong>{preview==="/"?"Home":preview.slice(1)}</strong><p>{preview==="/cards"?"Collectible worlds · Open a pack, explore the artwork.":preview==="/covers"?"Music & artwork · Explore the cover collection.":preview==="/illustrations"?"Characters & worlds · Drift through the archive.":preview==="/collaborations"?"Shared universes · Explore selected collaborations.":preview==="/collections"?"Original NFT worlds · Meet the characters and explore the collections.":preview==="/playground"?"Stories, moving images and worlds in the making.":preview==="/contacts"?"Get in touch · Start something together.":preview==="/about"?"The artist behind the worlds.":"Return home · Choose your next world."}</p></div></aside>
        {!mobile&&<DesktopPauseMenu open={menuOpen} activeHref={activeHref??"/"} onClose={()=>setMenuOpen(false)}/>}
        {mobile&&menuOpen&&<MobileFocusMenu activeHref={activeHref??"/"} pathname={pathname} onClose={()=>setMenuOpen(false)}/>}
      </div>
    </header>
  );
}
