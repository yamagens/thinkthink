const CUT_PUZZLES = bank.cuts;

const CUT_MODELS = bank.models[0];

// Each new answer outline was measured in the cutting plane's own coordinates.
(() => {
  const templates={"circle":["まる","<path d=\"M87 50 86.94 47.93 86.77 45.86 86.48 43.8 86.07 41.77 85.55 39.76 84.92 37.78 84.18 35.84 83.34 33.95 82.38 32.1 81.33 30.31 80.18 28.59 78.93 26.93 77.59 25.35 76.16 23.84 74.65 22.41 73.07 21.07 71.41 19.82 69.69 18.67 67.9 17.62 66.05 16.66 64.16 15.82 62.22 15.08 60.24 14.45 58.23 13.93 56.2 13.52 54.14 13.23 52.07 13.06 50 13 47.93 13.06 45.86 13.23 43.8 13.52 41.77 13.93 39.76 14.45 37.78 15.08 35.84 15.82 33.95 16.66 32.1 17.62 30.31 18.67 28.59 19.82 26.93 21.07 25.35 22.41 23.84 23.84 22.41 25.35 21.07 26.93 19.82 28.59 18.67 30.31 17.62 32.1 16.66 33.95 15.82 35.84 15.08 37.78 14.45 39.76 13.93 41.77 13.52 43.8 13.23 45.86 13.06 47.93 13 50 13.06 52.07 13.23 54.14 13.52 56.2 13.93 58.23 14.45 60.24 15.08 62.22 15.82 64.16 16.66 66.05 17.62 67.9 18.67 69.69 19.82 71.41 21.07 73.07 22.41 74.65 23.84 76.16 25.35 77.59 26.93 78.93 28.59 80.18 30.31 81.33 32.1 82.38 33.95 83.34 35.84 84.18 37.78 84.92 39.76 85.55 41.77 86.07 43.8 86.48 45.86 86.77 47.93 86.94 50 87 52.07 86.94 54.14 86.77 56.2 86.48 58.23 86.07 60.24 85.55 62.22 84.92 64.16 84.18 66.05 83.34 67.9 82.38 69.69 81.33 71.41 80.18 73.07 78.93 74.65 77.59 76.16 76.16 77.59 74.65 78.93 73.07 80.18 71.41 81.33 69.69 82.38 67.9 83.34 66.05 84.18 64.16 84.92 62.22 85.55 60.24 86.07 58.23 86.48 56.2 86.77 54.14 86.94 52.07Z\" fill=\"#ff9552\" stroke=\"#903d18\" stroke-width=\"2.1\" stroke-linejoin=\"round\"/>"],"ellipse":["だえん","<path d=\"M87 50 86.94 48.81 86.77 47.63 86.48 46.46 86.07 45.3 85.55 44.15 84.92 43.02 84.18 41.91 83.34 40.83 82.38 39.77 81.33 38.75 80.18 37.77 78.93 36.82 77.59 35.91 76.16 35.05 74.65 34.23 73.07 33.47 71.41 32.76 69.69 32.1 67.9 31.5 66.05 30.95 64.16 30.47 62.22 30.04 60.24 29.68 58.23 29.39 56.2 29.16 54.14 28.99 52.07 28.89 50 28.86 47.93 28.89 45.86 28.99 43.8 29.16 41.77 29.39 39.76 29.68 37.78 30.04 35.84 30.47 33.95 30.95 32.1 31.5 30.31 32.1 28.59 32.76 26.93 33.47 25.35 34.23 23.84 35.05 22.41 35.91 21.07 36.82 19.82 37.77 18.67 38.75 17.62 39.77 16.66 40.83 15.82 41.91 15.08 43.02 14.45 44.15 13.93 45.3 13.52 46.46 13.23 47.63 13.06 48.81 13 50 13.06 51.19 13.23 52.37 13.52 53.54 13.93 54.7 14.45 55.85 15.08 56.98 15.82 58.09 16.66 59.17 17.62 60.23 18.67 61.25 19.82 62.23 21.07 63.18 22.41 64.09 23.84 64.95 25.35 65.77 26.93 66.53 28.59 67.24 30.31 67.9 32.1 68.5 33.95 69.05 35.84 69.53 37.78 69.96 39.76 70.32 41.77 70.61 43.8 70.84 45.86 71.01 47.93 71.11 50 71.14 52.07 71.11 54.14 71.01 56.2 70.84 58.23 70.61 60.24 70.32 62.22 69.96 64.16 69.53 66.05 69.05 67.9 68.5 69.69 67.9 71.41 67.24 73.07 66.53 74.65 65.77 76.16 64.95 77.59 64.09 78.93 63.18 80.18 62.23 81.33 61.25 82.38 60.23 83.34 59.17 84.18 58.09 84.92 56.98 85.55 55.85 86.07 54.7 86.48 53.54 86.77 52.37 86.94 51.19Z\" fill=\"#ff9552\" stroke=\"#903d18\" stroke-width=\"2.1\" stroke-linejoin=\"round\"/>"],"square":["ましかく","<path d=\"M13 87 87 87 87 13 13 13Z\" fill=\"#ff9552\" stroke=\"#903d18\" stroke-width=\"2.1\" stroke-linejoin=\"round\"/>"],"triangle":["さんかく","<path d=\"M50 17.96 13 82.04 87 82.04Z\" fill=\"#ff9552\" stroke=\"#903d18\" stroke-width=\"2.1\" stroke-linejoin=\"round\"/>"],"rectangle":["ながしかく","<path d=\"M13 71.76 87 71.76 87 28.24 13 28.24Z\" fill=\"#ff9552\" stroke=\"#903d18\" stroke-width=\"2.1\" stroke-linejoin=\"round\"/>"],"pentagon":["ごかくけい","<path d=\"M50 14.81 13 41.69 27.13 85.19 72.87 85.19 87 41.69Z\" fill=\"#ff9552\" stroke=\"#903d18\" stroke-width=\"2.1\" stroke-linejoin=\"round\"/>"],"hexagon":["ろっかくけい","<path d=\"M87 50 68.5 17.96 31.5 17.96 13 50 31.5 82.04 68.5 82.04Z\" fill=\"#ff9552\" stroke=\"#903d18\" stroke-width=\"2.1\" stroke-linejoin=\"round\"/>"],"trapezoid":["だいけい","<path d=\"M13 71.68 87 71.68 67.34 28.32 32.66 28.32Z\" fill=\"#ff9552\" stroke=\"#903d18\" stroke-width=\"2.1\" stroke-linejoin=\"round\"/>"],"semicircle":["はんえん","<path d=\"M87 68.5 86.97 67.05 86.89 65.6 86.74 64.15 86.54 62.71 86.29 61.28 85.98 59.86 85.61 58.46 85.19 57.07 84.71 55.69 84.18 54.34 83.6 53.01 82.97 51.7 82.28 50.42 81.55 49.17 80.76 47.94 79.93 46.75 79.06 45.59 78.14 44.47 77.17 43.38 76.16 42.34 75.12 41.33 74.03 40.36 72.91 39.44 71.75 38.57 70.56 37.74 69.33 36.95 68.08 36.22 66.8 35.53 65.49 34.9 64.16 34.32 62.81 33.79 61.43 33.31 60.04 32.89 58.64 32.52 57.22 32.21 55.79 31.96 54.35 31.76 52.9 31.61 51.45 31.53 50 31.5 48.55 31.53 47.1 31.61 45.65 31.76 44.21 31.96 42.78 32.21 41.36 32.52 39.96 32.89 38.57 33.31 37.19 33.79 35.84 34.32 34.51 34.9 33.2 35.53 31.92 36.22 30.67 36.95 29.44 37.74 28.25 38.57 27.09 39.44 25.97 40.36 24.88 41.33 23.84 42.34 22.83 43.38 21.86 44.47 20.94 45.59 20.07 46.75 19.24 47.94 18.45 49.17 17.72 50.42 17.03 51.7 16.4 53.01 15.82 54.34 15.29 55.69 14.81 57.07 14.39 58.46 14.02 59.86 13.71 61.28 13.46 62.71 13.26 64.15 13.11 65.6 13.03 67.05 13 68.5Z\" fill=\"#ff9552\" stroke=\"#903d18\" stroke-width=\"2.1\" stroke-linejoin=\"round\"/>"],"parallelogram":["へいこうしへんけい","<path d=\"M13 68.5 64.8 68.5 87 31.5 35.2 31.5Z\" fill=\"#ff9552\" stroke=\"#903d18\" stroke-width=\"2.1\" stroke-linejoin=\"round\"/>"],"quad":["しかくけい","<path d=\"M13 83.16 87 70.94 69.55 16.84 18.58 38.83Z\" fill=\"#ff9552\" stroke=\"#903d18\" stroke-width=\"2.1\" stroke-linejoin=\"round\"/>"],"heptagon":["ななかくけい","<path d=\"M86.07 50 71.78 20.33 39.68 13 13.93 33.53 13.93 66.47 39.68 87 71.78 79.67Z\" fill=\"#ff9552\" stroke=\"#903d18\" stroke-width=\"2.1\" stroke-linejoin=\"round\"/>"],"octagon":["はっかくけい","<path d=\"M87 50 76.16 23.84 50 13 23.84 23.84 13 50 23.84 76.16 50 87 76.16 76.16Z\" fill=\"#ff9552\" stroke=\"#903d18\" stroke-width=\"2.1\" stroke-linejoin=\"round\"/>"],"nonagon":["きゅうかくけい","<path d=\"M86.44 50 77.65 25.85 55.39 13 30.08 17.46 13.56 37.15 13.56 62.85 30.08 82.54 55.39 87 77.65 74.15Z\" fill=\"#ff9552\" stroke=\"#903d18\" stroke-width=\"2.1\" stroke-linejoin=\"round\"/>"],"decagon":["じゅっかくけい","<path d=\"M87 50 79.93 28.25 61.43 14.81 38.57 14.81 20.07 28.25 13 50 20.07 71.75 38.57 85.19 61.43 85.19 79.93 71.75Z\" fill=\"#ff9552\" stroke=\"#903d18\" stroke-width=\"2.1\" stroke-linejoin=\"round\"/>"]};
  const data=bank.sections;
  for(const q of data) {
    const {model,path,key,other,...record}=q;
    CUT_MODELS[record.id]=model;
    const options=[key,...other].map((shape,i)=>({
      id:'p'+(i+1),label:templates[shape][0],
      art:i?templates[shape][1]:'<path d="'+path+'" fill="#ff9552" stroke="#903d18" stroke-width="2.1" stroke-linejoin="round"/>'
    }));
    CUT_PUZZLES.push({...record,options,solution:'p1'});
  }
})();
// Orthographic views of the same world coordinates used to calculate each answer.
function makeCutOrbit(el) {
  const svg = el('Drawing'), home = el('Home'), guide = el('Guide');
  const tau = 2*Math.PI;
  const dot = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const sub = (a,b) => a.map((v,i) => v-b[i]);
  const add = (a,b) => a.map((v,i) => v+b[i]);
  const mul = (a,k) => a.map(v => v*k);
  const norm = a => Math.hypot(...a);
  const unit = a => mul(a,1/norm(a));
  const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const colours = [
    [8,145,176], [64,115,226], [40,149,119], [140,90,204],
    [17,143,173], [66,112,202]
  ];
  let world, faces, points, clipped, keptPoints, centre, radius, colour, index;
  let yaw, pitch, guideOn = false, sectionOn = false, near = 1;
  let detail=null;
  let pointer = null, lastX = 0, lastY = 0, frame = 0;
  const nearZero = 0.00002;

  function radialRing(r,z,count=72) {
    return Array.from({length:count},(_,i) => [r*Math.cos(tau*i/count),r*Math.sin(tau*i/count),z]);
  }
  function geometry(m) {
    if(m.kind==='poly') return {
      points:m.points,
      faces:m.faces.map(f => ({normal:f.n, points:f.index.map(i=>m.points[i])}))
    };
    if(m.kind==='round') {
      const [low,high,h] = m.radiiHeight;
      const bottom = radialRing(low,-h/2), top = radialRing(high,h/2);
      const caps = [{normal:[0,0,-1], points:bottom}];
      if(high>0) caps.push({normal:[0,0,1],points:top});
      return {faces:caps, points:[...bottom,...top]};
    }
    const half = m.kind==='hemi', start = half ? 0 : -Math.PI/2;
    const rings = [];
    // Points on the actual spherical surface; there are no mesh edges in the drawing.
    for(let j=0;j<=24;j++) {
      const a=start+(Math.PI/2-start)*j/24;
      rings.push(...radialRing(Math.cos(a),Math.sin(a),64));
    }
    return {points:rings,faces:half?[{normal:[0,0,-1],points:radialRing(1,0)}]:[]};
  }
  function clipFace(face) {
    const out=[], input=face.points, distance=p=>near*(dot(world.normal,p)-world.d);
    let previous=input.at(-1), prev=distance(previous);
    for(const p of input) {
      const current=distance(p);
      if((prev<0)!==(current<0)) {
        const t=prev/(prev-current);
        out.push(add(previous,mul(sub(p,previous),t)));
      }
      if(current<=nearZero)out.push(p);
      previous=p;prev=current;
    }
    return {normal:face.normal,points:out};
  }
  function clipSolid() {
    clipped=faces.map(clipFace).filter(f=>f.points.length>=3);
    keptPoints=points.filter(p=>near*(dot(world.normal,p)-world.d)<=nearZero).concat(world.section);
    // Polyhedron vertices outside the cut can meet new section corners, which are
    // already present in the independently computed true section.
  }
  function visibleMark(p,cam) {
    if(sectionOn && near*dot(world.normal,cam)>0.001) return true;
    if(faces.some(f=>Math.abs(dot(f.normal,sub(p,f.points[0])))<nearZero && dot(f.normal,cam)>-.00001)) return true;
    if(world.kind==='poly') return false;
    if(world.kind==='round') {
      const [low,high,h]=world.radiiHeight, r=Math.hypot(p[0],p[1]), slope=(low-high)/h;
      if(Math.abs((low+high)/2-slope*p[2]-r)>.0001) return false;
      if(r<.00001) return Math.hypot(cam[0],cam[1])+slope*cam[2]>=0;
      return cam[0]*p[0]/r+cam[1]*p[1]/r+slope*cam[2]>-.003;
    }
    return norm(p)>.999 && dot(p,cam)>-.003;
  }
  function convexHull(points2d) {
    const sorted=points2d.slice().sort((a,b)=>a[0]-b[0] || a[1]-b[1]);
    const turn=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
    function half(list) {
      const out=[];
      for(const p of list){
        while(out.length>=2 && turn(out.at(-2),out.at(-1),p)<=.000001)out.pop();
        out.push(p);
      }
      out.pop();return out;
    }
    return half(sorted).concat(half(sorted.reverse()));
  }
  const fmt = n => Number(n.toFixed(2));
  const path = ps => 'M'+ps.map(p=>fmt(p[0])+','+fmt(p[1])).join(' ')+'Z';
  const rgb = (a,t) => 'rgb('+a.map(c=>Math.round(t<0?c*(1+t):c+(255-c)*t)).join(',')+')';
  function camera() {return [Math.cos(pitch)*Math.cos(yaw),Math.cos(pitch)*Math.sin(yaw),Math.sin(pitch)];}
  function homeAngles() {
    yaw=Math.atan2(world.cam[1],world.cam[0]);
    pitch=Math.asin(Math.max(-1,Math.min(1,world.cam[2])));
  }
  function stopDrag() {
    const old=pointer;pointer=null;
    if(old!==null && svg.hasPointerCapture?.(old))svg.releasePointerCapture(old);
    svg.removeAttribute('data-dragging');
  }
  // Show an orthographic, magnified detail of one face, using the true intersections.
  function findCornerDetail(m){
    if(m.kind!=='poly')return null;
    const candidates=[];
    for(const face of m.faces){
      const corners=face.index.map(i=>m.points[i]);
      const intersections=m.section.filter(p=>Math.abs(dot(face.n,sub(p,corners[0])))<.00007);
      if(intersections.length<2)continue;
      for(let i=0;i<corners.length;i++)for(const step of [-1,1]){
        const vertex=corners[i],end=corners[(i+step+corners.length)%corners.length];
        const other=corners[(i-step+corners.length)%corners.length],delta=sub(end,vertex),length=norm(delta),axis=unit(delta);
        const side=sub(other,vertex),across=unit(sub(side,mul(axis,dot(side,axis))));
        for(const cutPoint of intersections){
          const v=sub(cutPoint,vertex),t=dot(v,axis)/length;
          if(t<-.00004||t>.50004||norm(sub(v,mul(axis,t*length)))>.00008)continue;
          const lineEnd=intersections.reduce((a,b)=>norm(sub(b,cutPoint))>norm(sub(a,cutPoint))?b:a);
          if(norm(sub(lineEnd,cutPoint))<.0001)continue;
          // A face on which the cutting line coincides with this edge cannot show the gap.
          const tilt=Math.abs(dot(unit(sub(lineEnd,cutPoint)),across));
          const vertical=Math.abs(axis[2])>.999 && axis[2]<0;
          candidates.push({t:Math.max(0,t),length,axis,across,vertex,cutPoint,lineEnd,corners,vertical,
            preference:tilt*.3+(vertical?.5:0)});
        }
      }
    }
    return candidates.sort((a,b)=>Math.abs(a.t-b.t)>.00005?a.t-b.t:b.preference-a.preference)[0]||null;
  }
  function cornerDetailCaption(d) {
    if(d.t<.00005)return 'あおい まるは、むらさきの かどに ぴったり。';
    const near=d.t<=.10;
    let position;
    if(d.vertical || d.axis[2]>.999){
      const direction=d.vertical?'した':'うえ';
      position='その '+(near?'すぐ ':'')+direction;
    }else{
      position=near?'かどの すぐ そば':'へりの とちゅう';
    }
    return 'むらさきは かど。あおい まるは '+position+'。';
  }
  function cornerDetailDrawing(d,project) {
    const exact=d.t<.00005;
    const scale=75/(d.length*Math.max(.14,Math.min(1,d.t*2.15)));
    const local=p=>{
      const v=sub(p,d.vertex);
      return [353+dot(v,d.across)*scale,72+dot(v,d.axis)*scale];
    };
    const marker=(point,r,colour,diamond)=>{
      const [x,y]=point;
      return diamond?'<path d="M'+fmt(x)+' '+fmt(y-r)+'l'+r+' '+r+' -'+r+' '+r+' -'+r+' -'+r+'Z" fill="#fff" stroke="'+colour+'" stroke-width="1.8"/>':
        '<circle cx="'+fmt(x)+'" cy="'+fmt(y)+'" r="'+r+'" fill="#fff" stroke="'+colour+'" stroke-width="2.1"/>';
    };
    const violet='#7636a1',teal='#007999';
    const shape=path(d.corners.map(local)),cv=local(d.vertex),cp=local(d.cutPoint),far=local(d.lineEnd);
    let out='<g data-cut-edge-detail="true"><rect x="333" y="32" width="139" height="166" rx="12" fill="#fff" stroke="#9bbdce"/><text x="402" y="51" text-anchor="middle" font-family="sans-serif" font-size="12" fill="#23465c" font-weight="700">へりの かくだい</text><defs><clipPath id="cutEdgeCrop"><rect x="341" y="58" width="123" height="83" rx="5"/></clipPath></defs><g clip-path="url(#cutEdgeCrop)"><rect x="341" y="58" width="123" height="83" fill="#f5f9fd"/><path d="'+shape+'" fill="#e4eff8" stroke="#426079" stroke-width="2"/><path d="M'+cp.map(fmt).join(' ')+'L'+far.map(fmt).join(' ')+'" fill="none" stroke="'+teal+'" stroke-width="2.6"/>';
    out+=marker(cv,exact?6.4:4.2,violet,true)+marker(cp,exact?2.5:3.5,teal,false)+'</g>';
    out+=marker([347,155],3.6,violet,true)+'<text x="355" y="159" font-size="10.7" fill="#35364e">かど</text>'+marker([390,155],3,teal,false)+'<text x="399" y="159" font-size="10.7" fill="#35364e">きる ところ</text>';
    const label=exact?'かどを とおるよ':d.vertical?'かどの したを とおるよ':'へりの とちゅうだよ';
    out+='<text x="402" y="181" text-anchor="middle" font-family="sans-serif" font-size="10.8" font-weight="700" fill="#284963">'+label+'</text></g>';
    // Identical symbols link the crop to the rotating solid. The crop itself keeps the face front-on.
    out+=marker(project(d.vertex),exact?6.5:4.9,violet,true)+marker(project(d.cutPoint),exact?2.4:3.3,teal,false);
    return out;
  }

  function render() {
    if(!world)return;
    const useDetail=guideOn && !sectionOn && detail;
    svg.setAttribute('viewBox',useDetail?'0 0 478 240':'0 0 360 240');
    const cam=camera(), right=[-Math.sin(yaw),Math.cos(yaw),0], up=cross(cam,right);
    const raw=p=>[dot(p,right),-dot(p,up)];
    const rawPoints=points.map(raw);
    let xmin=Infinity,xmax=-Infinity,ymin=Infinity,ymax=-Infinity;
    for(const [x,y] of rawPoints){xmin=Math.min(xmin,x);xmax=Math.max(xmax,x);ymin=Math.min(ymin,y);ymax=Math.max(ymax,y);}
    const scale=Math.min(254/(xmax-xmin),173/(ymax-ymin),111/radius*1.46);
    const offset=[180-scale*(xmin+xmax)/2,119-scale*(ymin+ymax)/2];
    const project=p=>[offset[0]+scale*dot(p,right),offset[1]-scale*dot(p,up)];
    const outline=convexHull((sectionOn?keptPoints:points).map(project));
    const silhouette=path(outline);
    const ink=rgb(colour,-.55), bright=rgb(colour,.60), medium=rgb(colour,.14);
    const tint=rgb(colour,-.16);
    let markup='<defs><linearGradient id="cutOrbitSide" x1="0%" y1="0%" x2="100%" y2="16%"><stop stop-color="'+tint+'"/><stop offset=".30" stop-color="'+medium+'"/><stop offset=".57" stop-color="'+bright+'"/><stop offset="1" stop-color="'+rgb(colour,-.12)+'"/></linearGradient><radialGradient id="cutOrbitBall" cx="35%" cy="23%" r="84%"><stop stop-color="'+rgb(colour,.78)+'"/><stop offset=".43" stop-color="'+medium+'"/><stop offset="1" stop-color="'+tint+'"/></radialGradient></defs>';
    const shadowY=Math.min(231,offset[1]+scale*ymax+9);
    markup+='<ellipse cx="180" cy="'+fmt(shadowY)+'" rx="'+fmt((xmax-xmin)*scale*.38)+'" ry="4" fill="#255c83" opacity=".10"/>';
    if(guideOn && !sectionOn) {
      // This board represents the whole cutting plane. Its straight frame is
      // deliberately outside the marked trio. No cut outline is drawn here.
      const n=world.normal;
      const u=unit(cross(Math.abs(n[2])<.9?[0,0,1]:[0,1,0],n)),v=cross(n,u);
      const foot=add(centre,mul(n,world.d-dot(centre,n)));
      const ext=(axis)=>Math.max(...points.map(p=>Math.abs(dot(sub(p,foot),axis))));
      const w=Math.max(radius*.65,ext(u))*1.15,h=Math.max(radius*.65,ext(v))*1.15;
      const corner=(x,y)=>project(add(foot,add(mul(u,x*w),mul(v,y*h))));
      const board=path([corner(-1,-1),corner(1,-1),corner(1,1),corner(-1,1)]);
      markup+='<path d="'+board+'" fill="#84dcff" fill-opacity=".23" stroke="#1786ba" stroke-width="1.8" stroke-dasharray="5 4" stroke-linejoin="round"/>';
    }
    const smooth=world.kind!=='poly';
    if(smooth){
      const grad=world.kind==='round'?'cutOrbitSide':'cutOrbitBall';
      markup+='<path d="'+silhouette+'" fill="url(#'+grad+')" stroke="'+ink+'" stroke-width="1.6" stroke-linejoin="round"/>';
    }
    const visibleFaces=(sectionOn?clipped:faces).filter(f=>dot(f.normal,cam)>.00001);
    const light=unit(add(add(mul(right,-.45),mul(up,.82)),mul(cam,.64)));
    for(const f of visibleFaces){
      const brightness=.14+.45*dot(f.normal,light);
      markup+='<path d="'+path(f.points.map(project))+'" fill="'+rgb(colour,brightness)+'" stroke="'+ink+'" stroke-width="1.65" stroke-linejoin="round"/>';
    }
    if(sectionOn && near*dot(world.normal,cam)>.00001) {
      markup+='<path data-section="true" d="'+path(world.section.map(project))+'" fill="#ff9552" stroke="#903d18" stroke-width="2.4" stroke-linejoin="round"/>';
    }
    if(guideOn && !sectionOn) {
      const mark=world.marks.map(project);
      // An open construction through the points, never an implied closed triangle.
      markup+='<path d="M'+mark.map(p=>fmt(p[0])+','+fmt(p[1])).join(' ')+'" fill="none" stroke="white" stroke-opacity=".82" stroke-width="3.7"/><path d="M'+mark.map(p=>fmt(p[0])+','+fmt(p[1])).join(' ')+'" fill="none" stroke="#00749b" stroke-width="2" stroke-dasharray="4 4" stroke-linecap="round"/>';
    }
    // Back-facing marks remain discoverable, but have a different fill and edge.
    // Draw front-facing points last if two marks coincide in a particular view.
    const marks=world.marks.map((p,i)=>({xy:project(p),front:visibleMark(p,cam),i})).sort((a,b)=>Number(a.front)-Number(b.front));
    for(const {xy:[x,y],front,i} of marks) {
      const red=front?'#d61e46':'#a04b65';
      markup+='<g data-cut-mark="'+(i+1)+'" data-front="'+front+'" transform="translate('+fmt(x)+' '+fmt(y)+')"><circle r="8.8" fill="'+(front?red:'#fff')+'" stroke="'+(front?'#fff':red)+'" stroke-width="'+(front?'2':'1.7')+'"'+(front?'':' stroke-dasharray="3 2"')+'/><text y="3.65" text-anchor="middle" font-family="system-ui,sans-serif" font-size="10.4" font-weight="800" fill="'+(front?'#fff':red)+'">'+(i+1)+'</text></g>';
    }
    if(marks.some(m=>!m.front)){
      markup+='<g aria-hidden="true" transform="translate(8 227)"><circle cx="4" cy="-3" r="4.2" fill="white" stroke="#a04b65" stroke-width="1.2" stroke-dasharray="2 1.2"/><text x="13" fill="#5b4e68" font-family="system-ui,sans-serif" font-size="10" font-weight="650">うしろの てん</text></g>';
    }
    if(useDetail)markup+=cornerDetailDrawing(detail,project);
    el('GuideCaption').textContent=useDetail?cornerDetailCaption(detail):'あおい いたの むきに きるよ。';
    el('GuideCaption').hidden=!guideOn || sectionOn;
    el('Prompt').hidden=guideOn && !sectionOn;
    svg.innerHTML=markup;
  }
  function schedule() {
    if(!frame)frame=requestAnimationFrame(()=>{frame=0;render();});
  }
  function turn(dx,dy) {
    yaw=(yaw-dx)%tau;
    pitch=Math.max(-Math.PI/2+.012,Math.min(Math.PI/2-.012,pitch+dy));
    schedule();
  }
  svg.addEventListener('pointerdown',e=>{
    if(!world || pointer!==null || e.button!==0 || e.isPrimary===false)return;
    pointer=e.pointerId;lastX=e.clientX;lastY=e.clientY;svg.setPointerCapture(e.pointerId);svg.dataset.dragging='true';
  });
  svg.addEventListener('pointermove',e=>{
    if(e.pointerId!==pointer)return;
    const dx=e.clientX-lastX,dy=e.clientY-lastY;
    const rate=Math.PI/(Math.max(120,Math.min(svg.clientWidth,svg.clientHeight))*.88);
    turn(dx*rate,dy*rate);lastX=e.clientX;lastY=e.clientY;
  });
  ['pointerup','pointercancel','lostpointercapture'].forEach(name=>svg.addEventListener(name,e=>{if(e.pointerId===pointer)stopDrag();}));
  svg.addEventListener('keydown',e=>{
    if(!world)return;
    const directions={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
    if(e.key==='Home'){e.preventDefault();home.click();return;}
    const movement=directions[e.key];if(!movement)return;
    e.preventDefault();turn(movement[0]*Math.PI/12,movement[1]*Math.PI/12);
  });
  home.addEventListener('click',()=>{
    if(!world)return;stopDrag();homeAngles();
    if(sectionOn){near=dot(world.normal,camera())>=0?1:-1;clipSolid();}
    render();
  });
  guide.addEventListener('click',()=>{
    if(!world || sectionOn)return;
    guideOn=!guideOn;guide.setAttribute('aria-pressed',String(guideOn));render();
  });
  function start(id){
    stopDrag();world=CUT_MODELS[id];detail=findCornerDetail(world);
    const mesh=geometry(world);points=mesh.points;faces=mesh.faces;
    const bounds=[0,1,2].map(i=>{const v=points.map(p=>p[i]);return (Math.min(...v)+Math.max(...v))/2;});
    centre=bounds;radius=Math.max(...points.map(p=>norm(sub(p,centre))));
    index=Number(id.split('-')[1])+Number(id.split('-')[2])-2;
    colour=colours[index%colours.length];
    homeAngles();guideOn=false;sectionOn=false;guide.setAttribute('aria-pressed','false');
  }
  function showSection(value) {
    if(value && !sectionOn){near=dot(world.normal,camera())>=0?1:-1;clipSolid();}
    sectionOn=value;
    guide.disabled=value;guide.setAttribute('aria-pressed',String(!value && guideOn));render();
  }
  return {start,showSection};
}

window.CutGame = (() => {
  const el = suffix => document.getElementById('cut' + suffix);
  const orbit = makeCutOrbit(el);
  const labels = ['', 'やさしい', 'ふつう', 'むずかしい', 'たつじん'];
  const levels = labels.map((_, n) => CUT_PUZZLES.filter(p => p.level === n));
  const byId = new Map(CUT_PUZZLES.map(p => [p.id, p]));
  const storageKey = 'komorebi-post.cuts.v1';
  const helpHTML = '<ol><li>りったいを ゆびで なぞって まわそう。あかい 3つの てんは、うしろに まわると しろい まるに なるよ。</li><li>3つの てんを とおるように きってみよう。「きる むき」を おすと、あおい いたが でるよ。</li><li>きりくちを まっすぐ みた かたちを、ひとつ タップしよう。</li></ol><div class="parent-note"><strong>保護者の方へ</strong><p>赤い3点を通る平面で立体を切ったときの、断面の形を選びます。スワイプや矢印キーで立体を回せます。白抜きの番号は立体の奥にある点です。「きる むき」を押すと、3点を含む平面を水色で重ねます。角のある立体では、拡大図に頂点を紫のひし形、切断面と辺が交わる位置を青い丸で示します。水色の板の外枠は、その平面の向きを示しています。候補は切り口を正面から見た形です。タップするとすぐに判定し、立体の切り口に色がつきます。「きる まえを みる」で問題の図と見比べられます。間違えた問題は各レベルの「ふくしゅう」に集まります。</p></div>';
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(storageKey)) || {}; } catch {}
  const knownIds = list => new Set(Array.isArray(list) ? list.filter(id => byId.has(id)) : []);
  const solved = knownIds(saved.solved), missed = knownIds(saved.missed);
  const last = saved.last && typeof saved.last === 'object' ? saved.last : {};
  let level = [1, 2, 3, 4].includes(saved.level) ? saved.level : 1;
  let puzzle = null, picked = null, showSection = false, review = false, options = [];
  function save() {
    try { localStorage.setItem(storageKey, JSON.stringify({level, last, solved:[...solved], missed:[...missed],
      attempt:{id:puzzle.id, pick:picked, order:options.map(o => o.id)}})); } catch {}
  }
  function recent() {
    const p = byId.get(last[level]);
    return p && p.level === level ? p : levels[level][0];
  }
  function pending() { return levels[level].filter(p => missed.has(p.id)); }
  function questions(L) {return levels[L];}
window.statuses=L=>questions(L).map(p=>{const ids=[p]; return ids.some(q=>missed.has(q.id))?-1:ids.some(q=>solved.has(q.id))?1:0;});
window.jump=(L,N)=>{const list=questions(L);review=false;level=L;start(list[N-1]);};
function start(p, attempt) {
    report(p.level,questions(p.level).indexOf(p)+1);
    if(location.hash.startsWith('#cuts/')){
      const deepLink='#cuts/'+p.level+'/'+(levels[p.level].indexOf(p)+1);
      if(location.hash!==deepLink){try{history.replaceState(history.state,'',deepLink);}catch{}}
    }
    puzzle = p; level = p.level; last[level] = p.id; options = p.options.slice();
    const order = attempt && attempt.id === p.id && Array.isArray(attempt.order) ? attempt.order : [];
    if (order.length === options.length && new Set(order).size === options.length && options.every(o => order.includes(o.id))) {
      options.sort((a,b) => order.indexOf(a.id) - order.indexOf(b.id));
    } else {
      for (let i=options.length-1; i>0; i--) {
        const j = Math.floor(Math.random()*(i+1));
        [options[i],options[j]] = [options[j],options[i]];
      }
    }
    picked = attempt?.id === p.id && options.some(o => o.id === attempt.pick) ? attempt.pick : null;
    showSection = picked !== null;
    orbit.start(p.id);
    draw(); save();
  }
  function renderFigure(animate=false) {
    const drawing = el('Drawing');
    orbit.showSection(showSection);
    drawing.setAttribute('aria-label',puzzle.name + '。' + (showSection ? puzzle.explanation : puzzle.prompt));

    el('Toggle').textContent = showSection ? 'きる まえを みる' : 'きりくちを みる';
    el('Toggle').setAttribute('aria-pressed',String(showSection));
  }
  function renderChoices() {
    const box = el('Choices'); box.replaceChildren();
    box.style.setProperty('--choice-count',options.length);
    options.forEach(option => {
      const b=document.createElement('button');
      b.type='button'; b.className='cut-choice'; b.dataset.cutOption=option.id; b.disabled=picked!==null;
      const result = picked===null ? '' : option.id===puzzle.solution ? 'correct' : option.id===picked ? 'wrong' : '';
      b.dataset.result=result;
      b.setAttribute('aria-label',option.label+(result==='correct'?'、せいかい':result==='wrong'?'、えらんだ こたえ。ちがう かたち':''));
      b.innerHTML='<svg viewBox="0 0 100 100" aria-hidden="true">'+option.art+'</svg>';
      if(result) {
        const mark=document.createElement('span');
        mark.className='cut-mark';mark.setAttribute('aria-hidden','true');mark.textContent=result==='correct'?'✓':'×';b.append(mark);
      }
      box.append(b);
    });
  }
  function draw(animate=false) {
    const all=levels[level], done=picked!==null, right=picked===puzzle.solution;
    el('Name').textContent=puzzle.name;
    el('Prompt').textContent=puzzle.prompt;
    el('LevelLabel').textContent=(review?'ふくしゅう · ':'')+labels[level];
    el('Number').textContent='もんだい '+(all.indexOf(puzzle)+1)+' / '+all.length;
    renderFigure(animate);renderChoices();
    el('Actions').hidden=!done;
    const notice=el('Notice');
    notice.className='notice'+(done?(right?' good':' wrong'):'');
    notice.textContent=done?(right?'せいかい！ ':'おしい！ ')+puzzle.explanation:'きりくちを まっすぐ みた かたちを タップしよう。';
    el('Score').textContent=all.filter(p=>solved.has(p.id)).length+' / '+all.length;
    el('Levels').innerHTML=labels.slice(1).map((name,i)=>'<button type="button" class="level" data-cut-level="'+(i+1)+'" aria-pressed="'+(level===i+1)+'"><span class="lvl-art">'+leafBadge(i+1)+'</span>'+name+'<span class="lvl-check" aria-hidden="true">'+(level===i+1?'✓':'')+'</span></button>').join('');
    showQuestionRange(el('Picks'),all,puzzle.id,(visible,first)=>{
    el('Picks').replaceChildren();
    visible.forEach((p,withinPage)=>{
      const i=first+withinPage;
      const mark=missed.has(p.id)?'review':solved.has(p.id)?'good':'';
      const b=document.createElement('button'); b.type='button';b.className='pick';b.dataset.cutId=p.id;b.dataset.mark=mark;
      b.setAttribute('aria-pressed',String(p.id===puzzle.id));
      b.setAttribute('aria-label',(i+1)+'もんめ'+(mark==='review'?' ふくしゅう':mark==='good'?' せいかい':''));
      b.innerHTML=(i+1)+'<span class="mark" aria-hidden="true">'+(mark==='review'?'↻':mark==='good'?'✓':'')+'</span>';el('Picks').append(b);
    });
    });
    const count=pending().length;
    el('ReviewCount').textContent=count;el('Review').disabled=!review && !count;
    el('Review').setAttribute('aria-pressed',String(review));el('ReviewLabel').textContent=review?'ふくしゅうを おわる':'ふくしゅう';
    el('Next').textContent=review?(count?'つぎの ふくしゅう':'れんしゅうに もどる'):'つぎの もんだい';
  }
  el('Choices').addEventListener('click',event=>{
    const b=event.target.closest('[data-cut-option]');
    if(!b || picked!==null || !options.some(o=>o.id===b.dataset.cutOption))return;
    picked=b.dataset.cutOption;showSection=true;
    if(picked===puzzle.solution){solved.add(puzzle.id);grade(true);missed.delete(puzzle.id);tone([523,659,784]);}
    else {missed.add(puzzle.id);grade(false);tone([392,349]);}
    draw(true);save();if(event.detail===0)el('Next').focus();
  });
  el('Toggle').addEventListener('click',()=>{if(picked!==null){showSection=!showSection;renderFigure(true);}});
  el('Retry').addEventListener('click',()=>{if(picked!==null)start(puzzle);});
  el('Next').addEventListener('click',()=>{
    if(picked===null)return;
    const all=levels[level],index=all.indexOf(puzzle);
    if(review){
      const rest=pending();
      if(rest.length){start(rest.find(p=>all.indexOf(p)>index)||rest[0]);return;}
      review=false;
    }
    start(all[(index+1)%all.length]);
  });
  el('Levels').addEventListener('click',event=>{
    const b=event.target.closest('[data-cut-level]'),n=Number(b?.dataset.cutLevel);
    if(!levels[n]?.length || n===level)return;
    level=n;review=false;start(recent());
    if(event.detail===0)el('Levels').querySelector('[aria-pressed=true]').focus();
  });
  el('Picks').addEventListener('click',event=>{
    const b=event.target.closest('[data-cut-id]'),p=byId.get(b?.dataset.cutId);
    if(!p || p===puzzle)return;
    review=false;start(p);if(event.detail===0)el('Picks').querySelector('[aria-pressed=true]').focus();
  });
  el('Review').addEventListener('click',()=>{
    if(review){review=false;start(puzzle);return;}
    const first=pending()[0];if(first){review=true;start(first);}
  });
  function activate(){
    const match=/^#cuts\/([1-4])\/([1-9][0-9]{0,2})$/.exec(location.hash);
    const target=match && levels[Number(match[1])]?.[Number(match[2])-1];
    if(target){if(puzzle!==target){review=false;start(target,puzzle?undefined:saved.attempt);}return;}
    if(!puzzle)start(recent(),saved.attempt);
  }
  return {activate,helpHTML};
})();
