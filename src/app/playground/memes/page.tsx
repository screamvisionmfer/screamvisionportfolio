import type { Metadata } from "next";
import { MemeGallery } from "@/components/meme-gallery/MemeGallery";
export const metadata:Metadata={title:"Memes — SCREAM VISION",description:"Memes and moving images by SCREAM VISION. Browse, download and share."};
export default function Memes(){return <MemeGallery/>;}
