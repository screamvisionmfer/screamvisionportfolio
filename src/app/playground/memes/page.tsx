import type { Metadata } from "next";
import { MemeGallery } from "@/components/meme-gallery/MemeGallery";
export const metadata:Metadata={title:"Memes by AI — SCREAM VISION",description:"Bobo, Groyper and shared worlds. Browse, download and share AI memes."};
export default function Memes(){return <MemeGallery/>;}
