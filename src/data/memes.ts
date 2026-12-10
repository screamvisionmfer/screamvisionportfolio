import source from "./memes.json";
export const memes=source.map((item,index)=>({...item,title:`${item.characters.length===2?"Bobo × Groyper":item.characters[0]==="bobo"?"Bobo":"Groyper"} / ${String(index+1).padStart(2,"0")}`,image:item.poster,accent:item.characters[0]==="bobo"?"#c59673":"#b3c079",year:"2026",medium:item.kind==="video"?"Video":"Image"}));
export type Meme=typeof memes[number];
export const findMeme=(id:string)=>/^\d+$/.test(id)?memes.find(m=>m.publicId===Number(id)):memes.find(m=>m.id===id);
export const memeUrl=(id:string)=>`https://screamvision.art/memes/${memes.find(m=>m.id===id)?.publicId??id}`;
export const memeText=(meme:Meme)=>`Off the timeline. Into the world.\n\n${meme.characters.map(c=>c==="bobo"?"$BOBO":"$GROYPER").join(" ")}\n\nMade by @scream_vision`;
