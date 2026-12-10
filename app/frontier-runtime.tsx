"use client";
import { useEffect } from "react";
export function FrontierRuntime(){
  useEffect(()=>{
    let cleanup:undefined|(()=>void);let cancelled=false;
    const url='/frontier/flight.js';
    import(/* webpackIgnore: true */ /* @vite-ignore */ url).then(module=>{if(!cancelled)cleanup=module.mountFlight(document.getElementById('frontier'));}).catch(()=>{const status=document.getElementById('scene-status');if(status)status.textContent='Flight view unavailable · Explore the engineering content below';});
    return()=>{cancelled=true;cleanup?.();};
  },[]);
  return null;
}
