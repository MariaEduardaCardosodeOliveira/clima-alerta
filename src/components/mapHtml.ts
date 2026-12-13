// Página do mapa animado (roda dentro de uma WebView, com Leaflet).
// Camadas desenhadas por nós a partir da grade do Open-Meteo:
//  - campo de cores suavizado (interpolação bilinear + reamostragem suave), com bordas esmaecidas;
//  - vento em linhas brancas animadas com rastro (estilo Windy);
//  - transição suave entre uma hora e outra.
// Fundo: Esri (sem chave), contorno do Paraná e da sua cidade (IBGE) e nomes das cidades.
export const LEAFLET_CSS = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
export const LEAFLET_JS = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';

export const MAP_SCRIPT = String.raw`
var ESRI='https://server.arcgisonline.com/ArcGIS/rest/services/';
var map=L.map('m',{zoomControl:false,attributionControl:true,zoomAnimation:false,minZoom:5,maxZoom:11,zoomSnap:1}).setView([-24.6,-51.4],7);
map.attributionControl.setPrefix(false);
map.createPane('campo').style.zIndex=300;
map.createPane('contorno').style.zIndex=410;
map.createPane('rotulos').style.zIndex=420;
['campo','contorno','rotulos'].forEach(function(n){map.getPane(n).style.pointerEvents='none'});
L.tileLayer(ESRI+'Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',{maxNativeZoom:16,maxZoom:11,className:'base',attribution:'Esri · IBGE · Open-Meteo · RainViewer'}).addTo(map);
L.tileLayer(ESRI+'Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}',{pane:'contorno',maxNativeZoom:16,maxZoom:11,opacity:0.55,className:'estradas'}).addTo(map);
L.tileLayer(ESRI+'Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}',{pane:'rotulos',maxNativeZoom:16,maxZoom:11,className:'nomes'}).addTo(map);

var DPR=Math.min(window.devicePixelRatio||1,2);
var pane=map.getPane('campo');
function mk(){var c=document.createElement('canvas');c.style.position='absolute';c.style.left='0';c.style.top='0';pane.appendChild(c);return c}
var fc=mk(),pc=mk(),fx=fc.getContext('2d'),px=pc.getContext('2d');
var off=document.createElement('canvas'),ox=off.getContext('2d');
var SX=0,SY=0;
function place(){var s=map.getSize(),tl=map.containerPointToLayerPoint([0,0]);
 [fc,pc].forEach(function(c){L.DomUtil.setPosition(c,tl);if(c.width!==Math.round(s.x*DPR)||c.height!==Math.round(s.y*DPR)){c.width=Math.round(s.x*DPR);c.height=Math.round(s.y*DPR);c.style.width=s.x+'px';c.style.height=s.y+'px'}});
 if(SX!==s.x||SY!==s.y){SX=s.x;SY=s.y;seedAll()}}

// ---------- dados ----------
var G=null,LAYER='vento',FI=0;
var A=null,B=null,MIX=1,mixStart=0,MIXMS=700; // A = hora anterior, B = hora atual
function arrays(i){var f=G.frames[i];if(!f)return null;var n=f.values.length,o={t:new Float32Array(n),r:new Float32Array(n),g:new Float32Array(n),s:new Float32Array(n),u:new Float32Array(n),v:new Float32Array(n)};
 for(var k=0;k<n;k++){var x=f.values[k];o.t[k]=x.temp;o.r[k]=x.precip;o.g[k]=x.gust;o.s[k]=x.speed;var d=x.dir*Math.PI/180;o.u[k]=-x.speed*Math.sin(d);o.v[k]=-x.speed*Math.cos(d)}return o}
function setFrame(i,anim){if(!G)return;FI=i;var nb=arrays(i);if(!nb)return;A=anim&&B?B:nb;B=nb;MIX=anim?0:1;mixStart=performance.now();drawField()}
// amostra bilinear com borda esticada; e = quanto a borda esmaece (1 dentro, 0 longe)
var SMP={val:0,e:1};
function cr(p0,p1,p2,p3,t){return p1+0.5*t*(p2-p0+t*(2*p0-5*p1+4*p2-p3+t*(3*(p1-p2)+p3-p0)))}
// bicúbica (Catmull-Rom): curvas suaves, sem "losangos" da grade
function sampleSmooth(lat,lon,key){var b=G.bbox,R=G.rows,C=G.cols;
 var fr=(b.north-lat)/(b.north-b.south)*(R-1),fcI=(lon-b.west)/(b.east-b.west)*(C-1);
 var out=Math.max(0,-fr,fr-(R-1),-fcI,fcI-(C-1));SMP.e=Math.max(0,1-out/1.2);
 if(fr<0)fr=0;if(fr>R-1)fr=R-1;if(fcI<0)fcI=0;if(fcI>C-1)fcI=C-1;
 var r=Math.floor(fr),c=Math.floor(fcI),dr=fr-r,dc=fcI-c,a1=A[key],b1=B[key];
 function at(arr,rr,cc){rr=rr<0?0:rr>R-1?R-1:rr;cc=cc<0?0:cc>C-1?C-1:cc;return arr[rr*C+cc]}
 function bi(arr){var row=[];for(var i=-1;i<3;i++)row.push(cr(at(arr,r+i,c-1),at(arr,r+i,c),at(arr,r+i,c+1),at(arr,r+i,c+2),dc));return cr(row[0],row[1],row[2],row[3],dr)}
 var va=bi(a1),vb=b1===a1?va:bi(b1);SMP.val=va+(vb-va)*MIX;return SMP}
function sample(lat,lon,key){var b=G.bbox,R=G.rows,C=G.cols;
 var fr=(b.north-lat)/(b.north-b.south)*(R-1),fcI=(lon-b.west)/(b.east-b.west)*(C-1);
 var out=Math.max(0,-fr,fr-(R-1),-fcI,fcI-(C-1));SMP.e=Math.max(0,1-out/1.2);
 if(fr<0)fr=0;if(fr>R-1)fr=R-1;if(fcI<0)fcI=0;if(fcI>C-1)fcI=C-1;
 var r0=Math.floor(fr),c0=Math.floor(fcI),r1=Math.min(r0+1,R-1),c1=Math.min(c0+1,C-1),dr=fr-r0,dc=fcI-c0;
 function g(arr){return arr[r0*C+c0]*(1-dr)*(1-dc)+arr[r0*C+c1]*(1-dr)*dc+arr[r1*C+c0]*dr*(1-dc)+arr[r1*C+c1]*dr*dc}
 var va=g(A[key]),vb=g(B[key]);SMP.val=va+(vb-va)*MIX;return SMP}

// ---------- cores (r,g,b,alpha) ----------
var RAMPS={
 calor:[[0,70,60,190,.42],[8,50,100,225,.42],[14,40,160,225,.42],[18,50,195,170,.42],[22,120,205,80,.42],[26,240,205,60,.46],[30,245,145,45,.52],[34,225,65,50,.58],[40,170,25,95,.62]],
 chuva:[[0.05,90,190,255,0],[0.3,90,190,255,.35],[1,50,140,250,.55],[3,40,80,230,.65],[8,140,60,220,.72],[15,225,60,180,.78],[30,240,55,55,.85]],
 vento:[[0,40,70,150,.3],[15,40,130,190,.32],[25,50,170,140,.36],[40,130,195,70,.42],[55,235,195,50,.5],[70,240,125,40,.58],[90,215,50,60,.65],[120,160,40,150,.7]]};
var KEY={calor:'t',chuva:'r',vento:'g'};
function ramp(v,st,o){if(v<=st[0][0]){o[0]=st[0][1];o[1]=st[0][2];o[2]=st[0][3];o[3]=st[0][4];return}
 for(var i=1;i<st.length;i++){if(v<=st[i][0]){var a=st[i-1],b=st[i],k=(v-a[0])/(b[0]-a[0]);for(var j=0;j<4;j++)o[j]=a[j+1]+(b[j+1]-a[j+1])*k;return}}
 var l=st[st.length-1];o[0]=l[1];o[1]=l[2];o[2]=l[3];o[3]=l[4]}

// ---------- campo suavizado ----------
var STEP=5;
function drawField(){if(!G||!B)return;place();var s=map.getSize();
 var W=Math.ceil(s.x/STEP)+1,H=Math.ceil(s.y/STEP)+1;if(off.width!==W||off.height!==H){off.width=W;off.height=H}
 var img=ox.createImageData(W,H),d=img.data,st=RAMPS[LAYER],key=KEY[LAYER],o=[0,0,0,0];
 var lats=new Float64Array(H),lons=new Float64Array(W);
 for(var y=0;y<H;y++)lats[y]=map.containerPointToLatLng([0,y*STEP]).lat;
 for(var x=0;x<W;x++)lons[x]=map.containerPointToLatLng([x*STEP,0]).lng;
 for(y=0;y<H;y++)for(x=0;x<W;x++){var r=sampleSmooth(lats[y],lons[x],key);if(key==='r'&&r.val<0)r.val=0;ramp(r.val,st,o);var p=(y*W+x)*4;d[p]=o[0];d[p+1]=o[1];d[p+2]=o[2];d[p+3]=Math.round(o[3]*r.e*255)}
 ox.putImageData(img,0,0);
 fx.setTransform(1,0,0,1,0,0);fx.clearRect(0,0,fc.width,fc.height);
 fx.imageSmoothingEnabled=true;fx.imageSmoothingQuality='high';
 fx.drawImage(off,0,0,W,H,0,0,W*STEP*DPR,H*STEP*DPR)}

// ---------- vento: partículas com rastro ----------
var P=[];
function newP(p){p=p||{};p.x=Math.random()*SX;p.y=Math.random()*SY;p.age=0;p.max=80+Math.random()*80|0;return p}
function seedAll(){var n=Math.min(1200,Math.round(SX*SY/420));P=[];for(var i=0;i<n;i++){var p=newP();p.age=Math.random()*p.max|0;P.push(p)}}
function clearTrails(){px.setTransform(1,0,0,1,0,0);px.clearRect(0,0,pc.width,pc.height)}
var last=0;
function loop(ts){requestAnimationFrame(loop);if(ts-last<30)return;last=ts;if(!G||!B)return;
 if(MIX<1){MIX=Math.min(1,(ts-mixStart)/MIXMS);drawField()}
 if(LAYER!=='vento')return;
 px.setTransform(DPR,0,0,DPR,0,0);
 px.globalCompositeOperation='destination-out';px.fillStyle='rgba(0,0,0,0.045)';px.fillRect(0,0,SX,SY);
 px.globalCompositeOperation='source-over';px.lineWidth=1.4;px.lineCap='round';px.strokeStyle='rgba(255,255,255,0.75)';px.beginPath();
 var k=0.07*Math.pow(2,(map.getZoom()-7)*0.5);
 for(var i=0;i<P.length;i++){var p=P[i];if(p.age++>p.max){newP(p);continue}
  var ll=map.containerPointToLatLng([p.x,p.y]);var su=sample(ll.lat,ll.lng,'u');if(su.e<=0.05){newP(p);continue}var u=su.val,v=sample(ll.lat,ll.lng,'v').val;
  var nx=p.x+u*k,ny=p.y-v*k;px.moveTo(p.x,p.y);px.lineTo(nx,ny);p.x=nx;p.y=ny;
  if(nx<0||ny<0||nx>SX||ny>SY)newP(p)}
 px.stroke()}
requestAnimationFrame(loop);

map.on('movestart zoomstart',clearTrails);
map.on('move zoom moveend zoomend resize',function(){place();drawField()});

// ---------- radar, contornos, cidades, eu ----------
var radar=null,me=null,shapes=[],cities=[];
function setRadar(url){if(radar){map.removeLayer(radar);radar=null}if(url){radar=L.tileLayer(url,{pane:'campo',opacity:0.8,maxNativeZoom:7,maxZoom:11,className:'radar'}).addTo(map)}}
function setShapes(m){shapes.forEach(function(l){map.removeLayer(l)});shapes=[];
 if(m.estado)shapes.push(L.geoJSON(m.estado,{pane:'contorno',interactive:false,style:{color:'#ffffff',weight:1.6,opacity:0.75,fill:false}}).addTo(map));
 if(m.cidade)shapes.push(L.geoJSON(m.cidade,{pane:'contorno',interactive:false,style:{color:'#ffffff',weight:2.4,opacity:0.95,fillColor:'#ffffff',fillOpacity:0.1}}).addTo(map))}
function setCities(list){cities.forEach(function(l){map.removeLayer(l)});cities=list.map(function(c){
 return L.marker([c.lat,c.lon],{pane:'rotulos',interactive:false,icon:L.divIcon({className:'cid',iconSize:[0,0],html:'<i></i><span>'+c.nome+'</span>'})}).addTo(map)});showCities()}
function showCities(){var z=map.getZoom();cities.forEach(function(l){var el=l.getElement();if(el)el.style.display=z>=8?'none':''})}
map.on('zoomend',showCities);
function setMe(m){if(me)map.removeLayer(me);me=L.marker([m.lat,m.lon],{interactive:false,icon:L.divIcon({className:'eu',iconSize:[0,0],html:'<b></b><i></i>'})}).addTo(map);
 map.setView([m.lat,m.lon],m.zoom||8,{animate:false});map.panBy([0,m.offset||90],{animate:false});place();drawField()}
function onMsg(e){var m;try{m=typeof e.data==='string'?JSON.parse(e.data):e.data}catch(x){return}if(!m||!m.type)return;
 if(m.type==='grid'){G=m.grid;setFrame(Math.min(FI,G.frames.length-1),false)}
 if(m.type==='frame'){setFrame(m.index,m.anim!==false)}
 if(m.type==='layer'){LAYER=m.layer;clearTrails();drawField()}
 if(m.type==='radar')setRadar(m.url);
 if(m.type==='shapes')setShapes(m);
 if(m.type==='cities')setCities(m.list);
 if(m.type==='me')setMe(m)}
document.addEventListener('message',onMsg);window.addEventListener('message',onMsg);
window.__map={send:function(o){onMsg({data:o})},map:map};
place();
window.ReactNativeWebView&&window.ReactNativeWebView.postMessage('pronto');
`;

export const MAP_CSS = `html,body,#m{margin:0;height:100%;background:#1E2533}
.leaflet-container{background:#1E2533;font-family:-apple-system,system-ui,sans-serif}
.base .leaflet-tile{filter:brightness(1.6) contrast(1.1)}
.nomes .leaflet-tile{filter:brightness(1.8)}
.estradas .leaflet-tile{filter:grayscale(1) brightness(1.6)}
.leaflet-control-attribution{font-size:9px;background:rgba(15,23,42,.55)!important;color:#CBD5E1}
.leaflet-control-attribution a{color:#CBD5E1}
.cid i{position:absolute;left:-3px;top:-3px;width:6px;height:6px;border-radius:3px;background:#fff;box-shadow:0 0 0 1.5px rgba(15,23,42,.7)}
.cid span{position:absolute;left:7px;top:-9px;white-space:nowrap;color:#fff;font-size:12px;font-weight:600;text-shadow:0 1px 3px #000,0 0 6px rgba(0,0,0,.8)}
.eu b{position:absolute;left:-18px;top:-18px;width:36px;height:36px;border-radius:18px;background:rgba(59,130,246,.35);animation:pulso 2s infinite}
.eu i{position:absolute;left:-8px;top:-8px;width:16px;height:16px;border-radius:8px;background:#2563EB;border:3px solid #fff;box-sizing:border-box}
.eu span{position:absolute;left:0;top:-40px;transform:translateX(-50%);white-space:nowrap;color:#0F172A;background:#fff;border-radius:10px;padding:3px 8px;font-size:13px;font-weight:700;box-shadow:0 2px 8px rgba(0,0,0,.35)}
@keyframes pulso{0%{transform:scale(.6);opacity:1}100%{transform:scale(1.6);opacity:0}}`;

export function mapHtml(leafletCss = LEAFLET_CSS, leafletJs = LEAFLET_JS): string {
  return `<!doctype html><html><head>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">
<link rel="stylesheet" href="${leafletCss}">
<style>${MAP_CSS}</style>
</head><body><div id="m"></div>
<script src="${leafletJs}"></script>
<script>${MAP_SCRIPT}</script></body></html>`;
}

export const MAP_HTML = mapHtml();
