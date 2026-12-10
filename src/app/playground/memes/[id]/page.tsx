import { notFound, permanentRedirect } from "next/navigation";
import { memes, findMeme, memeUrl } from "@/data/memes";
export function generateStaticParams(){return memes.map(m=>({id:m.id}));}
export default async function LegacyMeme({params}:{params:Promise<{id:string}>}){const {id}=await params;const meme=findMeme(id);if(!meme)notFound();permanentRedirect(memeUrl(meme.id));}
