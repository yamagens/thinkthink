function roadtrace() {
    const {cols,rows,start,rules,signs}=bank.roadtrace[L][Q-1];
    const moves=[[0,-1],[1,0],[0,1],[-1,0]];
    const symbols=['○','△','□'];
    const symbolShapes=[
        '<circle r="8"/>',
        '<path d="M0 -9L9 7H-9Z"/>',
        '<rect x="-7" y="-7" width="14" height="14" rx="1"/>'
    ];
    const directions=['ひだり','まっすぐ','みぎ'];
    const arrows=['↶','↑','↷'];
    const step=66, margin=38, lane=26;
    const xy=([x,y])=>[(x+1)*step+margin,(y+1)*step+margin];
    const onGrid=([x,y])=>x>=0&&y>=0&&x<cols&&y<rows;
    const route=[[start[0],start[1]]];
    let heading=start[2], pointer=null, tip=null;
    const width=(cols+1)*step+margin*2,height=(rows+1)*step+margin*2;
    let roads='',marks='';
    const road=(a,b)=>{
        const [x,y]=xy(a),[u,v]=xy(b);
        return `<path d="M${x} ${y}L${u} ${v}"/>`;
    };
    for(let x=0;x<cols;x++)roads+=road([x,-1],[x,rows]);
    for(let y=0;y<rows;y++)roads+=road([-1,y],[cols,y]);
    for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
        const [u,v]=xy([x,y]);
        marks+=`<g transform="translate(${u} ${v})" fill="#fff9eb" stroke="#23495b" stroke-width="2.3">${symbolShapes[signs[y*cols+x]]}</g>`;
    }
    const legend=rules.map((turn,i)=>`<div><b>${symbols[i]}</b> <span>${arrows[turn+1]}　${directions[turn+1]}</span></div>`).join('');
    art.classList.add('road-art');
    art.innerHTML=`<section class="rule-card"><strong>くるまの むきから</strong>${legend}<small>くるまから ゆびで<br>みちを なぞろう</small></section>
        <svg class="road-board" aria-label="きごうの こうさてん" viewBox="0 0 ${width} ${height}">
        <g fill="none" stroke-linecap="round" stroke="#afc9cc" stroke-width="${lane+3}">${roads}</g>
        <g fill="none" stroke-linecap="round" stroke="#fbf8eb" stroke-width="${lane}">${roads}</g>
        <polyline class="trace" fill="none" stroke="#3d9a87" stroke-linecap="round" stroke-linejoin="round" stroke-width="8"/>
        ${marks}<g class="car"><path d="M-12 -8v5m0 8v5m24 -18v5m0 8v5" stroke="#283c47" stroke-width="6" stroke-linecap="round"/><rect x="-12" y="-17" width="24" height="34" rx="7" fill="#166d98" stroke="#fff" stroke-width="2"/>
        <path d="M-7 -4L0 -12L7 -4" fill="none" stroke="#fff" stroke-width="3"/><rect x="-7" y="5" width="14" height="5" rx="2" fill="#a6ddea"/></g></svg>`;
    const board=art.querySelector('svg');
    const trail=board.querySelector('.trace'),car=board.querySelector('.car');
    function repaint(){
        const points=route.map(xy);
        if(tip)points.push(tip);
        trail.setAttribute('points',points.map(p=>p.join(',')).join(' '));
        car.setAttribute('transform',`translate(${points.at(-1).join(' ')}) rotate(${heading*90})`);
    }
    function release(){
        const id=pointer;
        pointer=null;tip=null;
        if(id!==null&&board.hasPointerCapture(id))board.releasePointerCapture(id);
        repaint();
    }
    function advance(dir){
        if(done)return;
        const at=route.at(-1);
        const turn=onGrid(at)?rules[signs[at[1]*cols+at[0]]]:0;
        if(dir!==(heading+turn+4)%4){
            release();
            finish(false,onGrid(at)?`ここは「${directions[turn+1]}」だよ。`:'くるまの むきに すすもう。');
            return;
        }
        const next=[at[0]+moves[dir][0],at[1]+moves[dir][1]];
        route.push(next);heading=dir;tip=null;repaint();
        if(!onGrid(next)){release();finish(true,'ゴール！');}
    }
    function position(event){
        const point=board.createSVGPoint();
        point.x=event.clientX;point.y=event.clientY;
        const local=point.matrixTransform(board.getScreenCTM().inverse());
        return [local.x,local.y];
    }
    function track(event){
        if(event.pointerId!==pointer||done)return;
        const point=position(event);
        for(let i=0;i<Math.max(cols,rows)+2;i++){
            const at=route.at(-1),center=xy(at);
            const dx=point[0]-center[0],dy=point[1]-center[1];
            const dir=Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy>0?2:0);
            const along=Math.max(Math.abs(dx),Math.abs(dy)),cross=Math.min(Math.abs(dx),Math.abs(dy));
            if(cross>lane*.84)return;
            // After snapping to the next crossing, small reverse movements are touch jitter.
            if(along<step*.80){
                tip=along>15?[center[0]+moves[dir][0]*along,center[1]+moves[dir][1]*along]:null;
                repaint();return;
            }
            advance(dir);
            if(done||along<step*1.65)return;
        }
    }
    board.onpointerdown=e=>{
        if(done||pointer!==null)return;
        const [x,y]=position(e),[u,v]=xy(route.at(-1));
        if(Math.hypot(x-u,y-v)>31)return;
        e.preventDefault();pointer=e.pointerId;board.setPointerCapture(pointer);
    };
    board.onpointermove=e=>{
        if(pointer!==e.pointerId)return;
        const samples=e.getCoalescedEvents?.()||[];
        samples.forEach(track);track(e);
    };
    board.onpointerup=e=>{if(pointer===e.pointerId){track(e);release();}};
    board.onpointercancel=board.onlostpointercapture=e=>{if(pointer===e.pointerId)release();};
    board.setAttribute('tabindex','0');
    board.onkeydown=e=>{
        const dir=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(e.key);
        if(dir>=0){e.preventDefault();advance(dir);}
    };
    repaint();
}
