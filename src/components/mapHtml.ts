// Página do mapa animado (roda dentro de uma WebView). Usa Leaflet e desenha
// partículas de vento, manchas de chuva e calor a partir da grade do Open-Meteo.
export const MAP_HTML = `<!doctype html><html><head>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css">
<style>html,body,#m{margin:0;height:100%;background:#0E2A3B}.leaflet-control-attribution{font-size:9px}</style>
</head><body><div id="m"></div>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<script>
var map=L.map('m',{zoomControl:false,attributionControl:true}).setView([-24.3,-51.4],7);
L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',{maxZoom:10,maxNativeZoom:16,attribution:'Esri · Open-Meteo · RainViewer'}).addTo(map);
L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}',{maxZoom:10,maxNativeZoom:16,zIndex:650}).addTo(map);
var G=null,F=0,LAYER='vento',radar=null,me=null;
var cv=document.createElement('canvas');cv.style.position='absolute';cv.style.left=0;cv.style.top=0;cv.style.pointerEvents='none';cv.style.zIndex=450;
map.getContainer().appendChild(cv);var ctx=cv.getContext('2d');
function size(){cv.width=map.getSize().x;cv.height=map.getSize().y;}size();map.on('resize',size);
function grid(){return G&&G.frames[F]?G.frames[F].values:null}
function sample(lat,lon,key){var v=grid();if(!v)return 0;var b=G.bbox,R=G.rows,C=G.cols;
 var fr=(b.north-lat)/(b.north-b.south)*(R-1),fc=(lon-b.west)/(b.east-b.west)*(C-1);
 if(fr<0||fc<0||fr>R-1||fc>C-1)return null;var r0=Math.floor(fr),c0=Math.floor(fc),r1=Math.min(r0+1,R-1),c1=Math.min(c0+1,C-1),dr=fr-r0,dc=fc-c0;
 function g(r,c){return v[r*C+c][key]}
 return g(r0,c0)*(1-dr)*(1-dc)+g(r0,c1)*(1-dr)*dc+g(r1,c0)*dr*(1-dc)+g(r1,c1)*dr*dc;}
function uv(lat,lon){var s=sample(lat,lon,'speed');if(s===null)return null;
 var v=grid(),b=G.bbox,C=G.cols,R=G.rows;var fr=Math.round((b.north-lat)/(b.north-b.south)*(R-1)),fc=Math.round((lon-b.west)/(b.east-b.west)*(C-1));
 var d=v[fr*C+fc].dir*Math.PI/180;return [-s*Math.sin(d),-s*Math.cos(d)];}
var P=[];function seed(p){var s=map.getSize();p.x=Math.random()*s.x;p.y=Math.random()*s.y;p.age=Math.random()*80|0;}
for(var i=0;i<900;i++){var p={};seed(p);P.push(p);}
function color(t,stops){for(var i=1;i<stops.length;i++){if(t<=stops[i][0]){var a=stops[i-1],b=stops[i],k=(t-a[0])/(b[0]-a[0]);return 'rgba('+Math.round(a[1]+(b[1]-a[1])*k)+','+Math.round(a[2]+(b[2]-a[2])*k)+','+Math.round(a[3]+(b[3]-a[3])*k)+',';}}var l=stops[stops.length-1];return 'rgba('+l[1]+','+l[2]+','+l[3]+',';}
var GUST=[[0,74,222,128],[40,250,204,21],[70,249,115,22],[100,220,38,38]];
var TEMP=[[0,59,130,246],[18,34,197,94],[26,250,204,21],[32,249,115,22],[38,220,38,38]];
var RAIN=[[0,34,197,94],[5,250,204,21],[15,249,115,22],[30,220,38,38]];
function field(key,stops,alpha,minShow){if(!grid())return;var s=map.getSize(),step=14;
 for(var y=0;y<s.y;y+=step)for(var x=0;x<s.x;x+=step){var ll=map.containerPointToLatLng([x,y]);var val=sample(ll.lat,ll.lng,key);if(val===null||val<minShow)continue;
 ctx.fillStyle=color(val,stops)+alpha+')';ctx.fillRect(x,y,step,step);}}
var last=0;
function frame(ts){requestAnimationFrame(frame);if(ts-last<33)return;last=ts;if(!G)return;
 if(LAYER==='vento'){ctx.globalCompositeOperation='destination-in';ctx.fillStyle='rgba(0,0,0,0.9)';ctx.fillRect(0,0,cv.width,cv.height);ctx.globalCompositeOperation='source-over';
  ctx.lineWidth=1.4;for(var i=0;i<P.length;i++){var p=P[i];var ll=map.containerPointToLatLng([p.x,p.y]);var w=uv(ll.lat,ll.lng);if(!w||p.age++>90){seed(p);continue;}
   var k=0.06*Math.pow(2,map.getZoom()-7),nx=p.x+w[0]*k,ny=p.y-w[1]*k;var g=sample(ll.lat,ll.lng,'gust')||0;
   ctx.strokeStyle=color(g,GUST)+'0.9)';ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(nx,ny);ctx.stroke();p.x=nx;p.y=ny;}}
}
requestAnimationFrame(frame);
function redrawStatic(){ctx.clearRect(0,0,cv.width,cv.height);if(LAYER==='calor')field('temp',TEMP,0.38,-50);if(LAYER==='chuva')field('precip',RAIN,0.5,0.3);}
map.on('move zoom',function(){redrawStatic()});
function setRadar(url){if(radar){map.removeLayer(radar);radar=null}if(url){radar=L.tileLayer(url,{opacity:0.75,maxNativeZoom:7,maxZoom:10,zIndex:400}).addTo(map)}}
function onMsg(e){var m;try{m=JSON.parse(e.data)}catch(x){return}
 if(m.type==='grid'){G=m.grid;redrawStatic()}
 if(m.type==='frame'){F=m.index;redrawStatic()}
 if(m.type==='layer'){LAYER=m.layer;ctx.clearRect(0,0,cv.width,cv.height);redrawStatic()}
 if(m.type==='radar'){setRadar(m.url)}
 if(m.type==='me'){if(me)map.removeLayer(me);me=L.circleMarker([m.lat,m.lon],{radius:8,color:'#fff',weight:3,fillColor:'#2563EB',fillOpacity:1}).addTo(map).bindTooltip(m.label,{permanent:true,direction:'right',offset:[10,0]});map.setView([m.lat,m.lon],7)}
}
document.addEventListener('message',onMsg);window.addEventListener('message',onMsg);
window.ReactNativeWebView&&window.ReactNativeWebView.postMessage('pronto');
</script></body></html>`;
