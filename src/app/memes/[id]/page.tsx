import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { memes, findMeme, memeUrl, memeText } from "@/data/memes";
import { MemeGallery } from "@/components/meme-gallery/MemeGallery";
export function generateStaticParams(){return memes.map(m=>({id:String(m.publicId)}));}
export async function generateMetadata({params}:{params:Promise<{id:string}>}):Promise<Metadata>{const {id}=await params;const meme=findMeme(id);if(!meme)return {};const image="https://screamvision.art"+(meme.kind==="image"?meme.src:meme.poster);return {title:meme.title+" — SCREAM VISION",description:memeText(meme),alternates:{canonical:memeUrl(meme.id)},openGraph:{title:meme.title,description:memeText(meme),url:memeUrl(meme.id),images:[image]},twitter:{card:"summary_large_image",title:meme.title,description:memeText(meme),images:[image]}};}
export default async function MemePage({params}:{params:Promise<{id:string}>}){const {id}=await params;const meme=findMeme(id);if(!meme)notFound();if(!/^\d+$/.test(id))permanentRedirect(memeUrl(meme.id));return <MemeGallery initialId={meme.id}/>;}
