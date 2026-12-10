import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { memes, memeUrl, memeText } from "@/data/memes";
import { MemeGallery } from "@/components/meme-gallery/MemeGallery";
export function generateStaticParams(){return memes.map(m=>({id:m.id}));}
export async function generateMetadata({params}:{params:Promise<{id:string}>}):Promise<Metadata>{const {id}=await params;const meme=memes.find(m=>m.id===id);if(!meme)return {};const image="https://screamvision.art"+(meme.kind==="image"?meme.src:meme.poster);return {title:meme.title+" — SCREAM VISION",description:memeText(meme),alternates:{canonical:memeUrl(id)},openGraph:{title:meme.title,description:memeText(meme),url:memeUrl(id),images:[image]},twitter:{card:"summary_large_image",title:meme.title,description:memeText(meme),images:[image]}};}
export default async function MemePage({params}:{params:Promise<{id:string}>}){const {id}=await params;if(!memes.some(m=>m.id===id))notFound();return <MemeGallery initialId={id}/>;}
