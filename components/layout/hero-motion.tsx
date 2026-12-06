"use client";
import Image from "next/image";
import {useEffect,useState} from "react";
const words=["Salesforce","Admin","Developer","AI"];
export function HeroWord(){const [index,setIndex]=useState(0);useEffect(()=>{if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;const timer=window.setInterval(()=>setIndex(i=>(i+1)%words.length),2600);return()=>window.clearInterval(timer)},[]);return <span className="inline-block"><span key={index} className="ttf-rotating-word">{words[index]}</span></span>}
export function HeroVisual(){const [move,setMove]=useState({x:0,y:0});return <div aria-label="Illustration of Salesforce learning milestones" role="img" className="relative mx-auto aspect-square w-full max-w-[480px]" style={{"--mx":`${move.x*18}px`,"--my":`${move.y*18}px`} as React.CSSProperties} onPointerMove={event=>{if(event.pointerType==="touch"||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;const rect=event.currentTarget.getBoundingClientRect();setMove({x:(event.clientX-rect.left)/rect.width-.5,y:(event.clientY-rect.top)/rect.height-.5})}} onPointerLeave={()=>setMove({x:0,y:0})}>
<div className="ttf-ring ttf-ring--dashed"/><div className="ttf-ring"/><div className="ttf-hero-logo"><Image src="/brand/ttf-logo-512.png" alt="" width={512} height={512} priority sizes="(max-width: 768px) 40vw, 180px"/></div>
<div className="ttf-orbit-card left-0 top-[18%]">Admin ✓</div><div className="ttf-orbit-card right-0 top-[34%]" style={{animationDelay:"-1.5s"}}>Developer &lt;/&gt;</div><div className="ttf-orbit-card bottom-[14%] left-[12%]" style={{animationDelay:"-3s"}}>Offer letter ✦</div></div>}

