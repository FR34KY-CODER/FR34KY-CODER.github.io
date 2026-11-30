import type {ReactNode} from "react";

export function Walker(){return <span className="walking-figure" aria-hidden="true"/>;}

const blocks=["Kota","DAV Public School","LNMIIT","Project studio","LICAI Lab","Celebal Technologies","Open Retail Data Model","Convocation","Jaipur"];
const repeat=(count:number,draw:(i:number)=>ReactNode)=>Array.from({length:count},(_,i)=><g key={i}>{draw(i)}</g>);

function StreetDetails(){
  return <defs>
    <linearGradient id="walk-glazing" x2=".65" y2="1" gradientUnits="objectBoundingBox"><stop stopColor="#c8c5b2"/><stop offset=".36" stopColor="#73939e"/><stop offset=".7" stopColor="#4d6376"/><stop offset="1" stopColor="#293b51"/></linearGradient>
    <pattern id="walk-brick" width="13" height="8" patternUnits="userSpaceOnUse"><rect width="13" height="8" fill="#ae6954"/><path d="M0 0h13M0 4h13M4 0v4m6 0v4" fill="none" stroke="#e19b78" strokeWidth=".65"/></pattern>
    <pattern id="walk-grille" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="#564354"/><path d="m0 0 5 5m-5 0 5-5" stroke="#deaa80" strokeWidth=".8"/></pattern>
    <pattern id="walk-shutter" width="8" height="5" patternUnits="userSpaceOnUse"><rect width="8" height="5" fill="#586a73"/><path d="M0 1h8" stroke="#98a4a2"/></pattern>
    <g id="walk-window"><rect width="22" height="30" rx="1" fill="#573e43"/><path d="M3 3h7v21H3zm9 0h7v21h-7z" fill="url(#walk-glazing)"/><path d="M-2 28h26v3H-2z" fill="#e1b78e"/></g>
    <g id="walk-arch"><path d="M0 35V14Q1 5 12 1Q23 5 24 14v21" fill="#483741" stroke="#ecc29c" strokeWidth="2"/><path d="M3 31V15q0-5 9-10 9 5 9 10v16z" fill="url(#walk-grille)"/><path d="M-3 34h30v4H-3z" fill="#f1c6a4"/></g>
    <g id="walk-tank"><path d="M0 0h18v14Q9 17 0 14z" fill="#4e4d58"/><ellipse cx="9" rx="9" ry="3" fill="#757079"/><path d="M3 16v5m12-5v5M1 6h16" stroke="#655763" strokeWidth="2"/></g>
    <g id="walk-tree"><path d="M-5 0 -2-38 -14-53 -10-55 1-44 8-64 11-62 5-37 5 0" fill="#59464a"/><path d="M-29-36q-16-2-13-16-10-10 3-19 0-16 15-16 8-17 24-10 17-9 25 6 19 0 18 17 15 15 1 24-4 15-24 13-12 10-25 2z" fill="#425756"/><path d="M-40-65q3-16 19-15 5-15 21-12 14-7 20 5 13-1 18 9-14-6-23 2-16-5-25 5-14-4-30 6z" fill="#768474"/><path d="M-29-50q11-7 20-3m20-14q10-5 17-2" fill="none" stroke="#92977d" strokeWidth="2"/></g>
    <g id="walk-lamp"><path d="M0 0v-72q0-8-9-8h-9" fill="none" stroke="#46414b" strokeWidth="2.6"/><path d="M-23-80h14l-2 4h-12z" fill="#f1c892"/><path d="M-3 0v-9h6v9" fill="#60545a"/></g>
    <g id="walk-cycle-rack" fill="none" stroke="#493f47" strokeWidth="1.8"><circle cx="0" cy="-8" r="8"/><circle cx="27" cy="-8" r="8"/><path d="m0-8 9-12 6 12H0l10-14m5 14 8-15 4 15m-6-17h5M6-22h8"/></g>
    <g id="walk-bench"><path d="M0-13h37v3H0zm0 5h37v3H0z" fill="#a57254"/><path d="M5 0v-16m27 0V0" stroke="#44404b" strokeWidth="2"/></g>
  </defs>;
}
function Windows({x,y,n,step=32}:{x:number;y:number;n:number;step?:number}){
 return <g transform={`translate(${x} ${y})`}>{repeat(n,i=><use href="#walk-window" x={i*step}/>)}</g>;
}
function Homes({palace=false}:{palace?:boolean}){
 return <>{repeat(4,i=>{
 const x=46+i*118,y=[105,79,57,90][i]-(palace?15:0);
 return <g transform={`translate(${x} ${y})`}><rect width="122" height={218-y} fill={(palace?["#c47d6b","#da977d","#bf7667","#dda287"]:["#cf977b","#99a8a3","#b77866","#d7b18e"])[i]}/>
 <path d="M-3 0h128v5H-3zM0 46h123v3H0z" fill="#f0cba4"/>{repeat(3,j=><use href="#walk-arch" x={11+j*38} y="7"/>)}
 <path d="M7 43h105v8H7z" fill="#805b59"/><rect x="6" y="36" width="108" height="8" fill="url(#walk-grille)"/>
 <rect x="49" y={166-y} width="30" height="52" fill="#5f494d"/><path d={`M8 ${163-y}h35v6H8z`} fill="#92525c"/>
 {palace?<>{repeat(4,j=><path fill="#e3a987" d={`M${j*31} 0v-5q7-1 10-13 4 12 12 13v5z`}/>)}</>:<use href="#walk-tank" x="73" y="-20"/>}</g>;
 })}</>;
}
function Campus({school=false,ceremony=false}:{school?:boolean;ceremony?:boolean}){
 return <><path d="M45 218V97l165-20v141zm314 0V77l180 23v118z" fill={school?"#c6a388":"url(#walk-brick)"}/>
 {[58,367].map(x=><g key={x}><Windows x={x} y={108} n={5} step={28}/><Windows x={x} y={163} n={5} step={28}/><path d={`M${x-14} 151h171v6H${x-14}z`} fill="#e8bf9a"/></g>)}
 <path d="M199 218V78h23V63h109v14h29v141z" fill={school?"#d8bf9c":"#b77459"}/><path d="M193 77h174v6H193zM218 62h118v5H218z" fill="#f2cda3"/>
 {repeat(4,i=><use href="#walk-arch" x={207+i*37} y="98"/>)}<path d="M194 157h171v-9H194z" fill="#f2cda3"/>{repeat(6,i=><path d={`M${199+i*30} 156v62h8v-62`} fill="#e5b890"/>)}
 {school?<><path d="M281 62V17" stroke="#55444b" strokeWidth="2"/><path d="M282 19q9-4 24 0v11q-15-4-24 0" fill="#d6a460"/><use href="#walk-cycle-rack" x="123" y="219"/><use href="#walk-cycle-rack" x="147" y="219"/></>:<use href="#walk-bench" x="101" y="220"/>}
 {school&&<g transform="translate(430 206)" stroke="#53525a" strokeWidth="2" fill="none"><path d="M0 10v-45l-12-6"/><rect x="-27" y="-47" width="20" height="14" fill="#cbb8a4"/><path d="M-26-36h10l-2 6h-6z" stroke="#945a46"/></g>}
 {ceremony&&<g><path d="M179 137h200v15H179z" fill="#882e4a"/><text x="279" y="148" textAnchor="middle" fill="#ffe1ae" fontSize="8" letterSpacing="2">CONVOCATION</text>{repeat(12,i=><path d={`m${178+i*17} 153 7 9 7-9`} fill={i%2?"#d5a563":"#a44755"}/>)}</g>}
 </>;
}
function Office(){
 return <><path d="M87 218V71l192-32 164 27v152z" fill="url(#walk-glazing)"/><path d="m279 39 164 27v152H279z" fill="#455769" opacity=".58"/>
 <path d="m110 88 141-25-87 119h-56zm207-30 68 12-81 87z" fill="#d8e4d5" opacity=".22"/>
 {repeat(11,i=><path d={`M${93+i*34} ${i<6?71-i*5:45+(i-5)*5}V218`} stroke="#465363" strokeWidth="3"/>)}
 {repeat(5,i=><path d={`M85 ${72+i*31}l194 ${-32+i*6} 166 ${27-i*5}`} fill="none" stroke="#c0b4a9" strokeWidth="3"/>)}
 <path d="M198 218v-52l118-7 51 8v51z" fill="#5c5a63"/><path d="m188 165 128-13 59 11-6 6-180 3z" fill="#e6b58f"/><rect x="229" y="178" width="70" height="39" fill="url(#walk-glazing)"/><path d="M263 179v38" stroke="#343c47" strokeWidth="3"/><image href="/images/celebal-wordmark.webp" x="304" y="173" width="54" height="24"/>
 <g fill="#728274">{[146,390].map(x=><g key={x} transform={`translate(${x} 216)`}><path d="M-15-7q-10-11 1-15 0-10 11-8 9 2 8 14 12-1 10 9z"/><path d="M-19-8h46l-4 10h-38z" fill="#bd9d86"/></g>)}</g>
 <use href="#walk-bench" x="385" y="217"/></>;
}
function Workshop({lab=false,warehouse=false}:{lab?:boolean;warehouse?:boolean}){
 return <><path d="M72 218V107l71-24v17l72-24v17l80-23v18l79-25v23l91-14v146z" fill={warehouse?"#8f7570":"url(#walk-brick)"}/>
 <path d="m69 106 74-25v17l72-24v17l80-23v18l79-25v23l93-14" fill="none" stroke="#e2b391" strokeWidth="4"/>
 {repeat(4,i=><g transform={`translate(${88+i*93} 122)`}><rect width="83" height="87" fill="#424655" stroke="#d2a78b" strokeWidth="4"/><rect x="3" y="3" width="77" height="72" fill={warehouse?"#695757":lab?"#857d6f":"#aa8972"}/>
 {warehouse?<>{repeat(3,j=><g transform={`translate(4 ${10+j*22})`}>{repeat(3,k=><rect x={k*24} y={k%2*3} width="21" height="14" fill={k%2?"#cb9974":"#dbb789"}/>)}<path d="M0 17h75" stroke="#494651" strokeWidth="3"/></g>)}</>:<>
 {lab||i%2===0?<>{repeat(8,j=><rect x={5+j*9} y={22-j%3*3} width="6" height={19+j%3*3} fill={["#514556","#d0a76f","#9a6860"][j%3]}/>)}<path d="M4 42h75" stroke="#594650" strokeWidth="3"/></>:<g><path d="M12 34h52v23H12z" fill="#38454e"/><path d="m17 49 11-9 10 6 8-4 11 4" fill="none" stroke="#a7c7b4"/></g>}
 <path d="M4 61h74v4H4zm7 4h3v10h-3zm54 0h3v10h-3z" fill="#4a4148"/><path d="M48 2v10m-7 5 7-5 7 5z" stroke="#4a4148" fill="#ecca92"/></>}
 <path d="M41 2v76M2 12h79" stroke="#564d52" strokeWidth="2"/></g>)}
 {warehouse?<g transform="translate(86 218)"><path d="M0-4h41v3H0zm2 0v-24h4v24" fill="#484750"/><path d="M9-5v-14h13v14zm14 0v-19h15v19z" fill="#d4a781"/><circle cx="8" cy="-1" r="3" fill="#373643"/><circle cx="35" cy="-1" r="3" fill="#373643"/></g>:lab?<g transform="translate(88 91)"><rect width="108" height="16" fill="#48615e"/><text x="54" y="11" textAnchor="middle" fontSize="8" fill="#fae7c5" letterSpacing="1.4">LICAI LAB</text></g>:<g transform="translate(96 216)"><path d="M0 0v-29" stroke="#46434b" strokeWidth="3"/><rect x="-5" y="-47" width="10" height="22" rx="3" fill="#34333b"/>{["#d37f69","#d1a267","#81a299"].map((c,i)=><circle key={c} cy={-42+i*6} r="2" fill={c}/>)}</g>}
 {warehouse?<rect x="421" y="138" width="37" height="71" fill="url(#walk-shutter)"/>:<use href="#walk-cycle-rack" x="431" y="217"/>}
 </>;
}
function Block({index}:{index:number}){
 if(index===0||index===8)return <Homes palace={index===8}/>;
 if(index===1||index===2||index===7)return <Campus school={index===1} ceremony={index===7}/>;
 if(index===5)return <Office/>;
 return <Workshop lab={index===4} warehouse={index===6}/>;
}
export function JourneyLandscape(){
 return <div className="road-art" aria-hidden="true">
 <div className="walk-sunset"/><div className="walk-horizon"/>
 <svg className="town-distance" viewBox="0 0 1600 140" preserveAspectRatio="none">{repeat(48,i=>{
 const x=i*34,h=20+(i*47)%65;return <g><rect x={x} y={140-h} width={42} height={h} fill={i%2?"#766879":"#817080"}/><path d={`M${x+7} ${140-h}v-8h13v8`} fill="#766879"/></g>;
 })}</svg>
 <div className="street-elevation"><svg viewBox="0 0 5400 228" preserveAspectRatio="none"><StreetDetails/>
 {repeat(blocks.length,i=><g transform={`translate(${i*600} 0)`}><Block index={i}/>
 <use href="#walk-tree" transform="translate(33 218) scale(.86)"/><use href="#walk-tree" transform="translate(557 218) scale(1.12)"/>
 <use href="#walk-lamp" x="504" y="220"/><path d="M0 218h600v10H0z" fill="#a58b7e"/><path d="M0 219h600" stroke="#d0b29b" strokeWidth="2"/>
 </g>)}
 </svg></div>
 <svg className="walk-utilities" viewBox="0 0 1800 190" preserveAspectRatio="none">{repeat(6,i=><g transform={`translate(${i*300} 0)`}><path d="M0 40q145 39 300 0m-300 5q145 45 300 0" fill="none" stroke="#4a424e" strokeWidth="1"/><path d="M0 32v158" stroke="#55444c" strokeWidth="3"/><path d="M-7 38H8m-14 6H8" stroke="#55444c" strokeWidth="2"/></g>)}</svg>
 <div className="walk-verge"/></div>;
}
