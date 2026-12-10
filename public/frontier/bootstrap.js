import { mountFlight } from './flight.js';
function start(){mountFlight(document.getElementById('frontier'));}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});
else start();

