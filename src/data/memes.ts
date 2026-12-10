import source from "./memes.json";
export const memes=source.map((item,index)=>({...item,title:`${item.characters.length===2?"Bobo × Groyper":item.characters[0]==="bobo"?"Bobo":"Groyper"} / ${String(index+1).padStart(2,"0")}`,image:item.poster,accent:item.characters[0]==="bobo"?"#c59673":"#b3c079",year:"2026",medium:item.kind==="video"?"AI video":"AI artwork"}));
export type Meme=typeof memes[number];
export const memeUrl=(id:string)=>`https://screamvision.art/playground/memes/${id}`;
export const memeText=(meme:Meme)=>`Off the timeline. Into the world.\n\n${meme.characters.map(c=>c==="bobo"?"$BOBO":"$GROYPER").join(" ")}\nMade with AI by @scream_vision`;
