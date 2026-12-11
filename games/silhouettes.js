// Both games use the same unit triangles, lengths and orientation within a question.
function triangleCorners([x,y,t]) {
    if (t === 2) return [[x,y],[x+1,y],[x+1,y+1]];
    if (t === 1) return [[x+1,y],[x+1,y+1],[x,y+1]];
    return [[x,y],[x+1,y],[x,y+1]];
}

function silhouette(tiles, equilateral) {
    const project = ([x,y]) => equilateral ? [x+y/2, -y*Math.sqrt(3)/2] : [x,-y];
    const outlines = new Map();
    const triangles = tiles.map(tile => {
        const corners = triangleCorners(tile);
        corners.forEach((a,i) => {
            const b = corners[(i+1)%3];
            if (!outlines.delete(b+';'+a)) outlines.set(a+';'+b,[a,b]);
        });
        return corners.map(project);
    });
    const points = triangles.flat();
    const xs=points.map(p=>p[0]), ys=points.map(p=>p[1]);
    const left=Math.min(...xs), right=Math.max(...xs), top=Math.min(...ys), bottom=Math.max(...ys);
    const path = polygon => 'M'+polygon.map(p=>p.join(' ')).join('L')+'Z';
    const edges = [...outlines.values()].map(([a,b])=>'M'+project(a).join(' ')+'L'+project(b).join(' ')).join('');
    return {fill:triangles.map(path).join(''), edges, width:right-left, height:bottom-top,
            cx:(left+right)/2, cy:(top+bottom)/2};
}

function drawSilhouette(shape,x,y,scale,color,inside='') {
    return `<g transform="translate(${x} ${y}) scale(${scale}) translate(${-shape.cx} ${-shape.cy})">
        <path d="${shape.fill}" fill="${color}" stroke="${color}" stroke-width=".018"/>
        ${inside}<path d="${shape.edges}" stroke="#25475a" stroke-width="2" vector-effect="non-scaling-stroke" fill="none" stroke-linejoin="round"/></g>`;
}

function bindChoice(node,choose) {
    node.onclick=choose;
    node.onkeydown=e=>{
        if(e.key==='Enter'||e.key===' '){e.preventDefault();choose();}
    };
}
