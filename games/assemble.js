function assemble() {
    const {kind,choices,answer,turns}=bank.assemble[L][Q-1];
    const shapes=choices.map(tiles=>silhouette(tiles,kind));
    const target=silhouette(answer.flatMap(i=>choices[i]),kind);
    const chosen=new Set();
    const rotate=L>0, hiddenCount=L===3;
    const steps=kind?6:8;
    const rotations=rotate?turns.slice():choices.map(()=>0);
    const width=860, cardWidth=Math.min(155,(width-24)/choices.length);
    const scale=Math.min(64,640/target.width,146/target.height,...shapes.map(shape=>{
        if(!rotate)return Math.min((cardWidth-24)/shape.width,110/shape.height);
        const diameter=Math.hypot(shape.width,shape.height);
        return Math.min(cardWidth-20,104)/diameter;
    }));
    const colors=['#79c8bb','#f4c56f','#a7baec','#edaba2','#c7b2d9'];
    const confirm=btn('けってい',()=>{
        if(done||!maySubmit())return;
        finish(chosen.size===answer.length&&answer.every(i=>chosen.has(i)), 'みほんの わかれめを みてね。');
        paint();
    });

    function maySubmit(){
        return hiddenCount?chosen.size>0:chosen.size===answer.length;
    }

    function paint(){
        const seams=done?answer.map((index,i)=>`<path d="${shapes[index].fill}" fill="${colors[i]}"/><path d="${shapes[index].edges}" fill="none" stroke="#355464" stroke-dasharray="4 3" stroke-width="1.5" vector-effect="non-scaling-stroke"/>`).join(''):'';
        const instruction=rotate?'まわして つかえるよ。':'むきは そのまま。';
        const request=hiddenCount?'みほんに あう かけらを えらぼう':`みほんを つくる ${answer.length}まいを えらぼう`;
        let drawing=`<text x="430" y="24" class="prompt">${instruction}${request}</text>`;
        drawing+=drawSilhouette(target,430,111,scale,'#a6bfcb',seams);
        choices.forEach((_,i)=>{
            const x=(width-cardWidth*choices.length)/2+cardWidth*i+3;
            const cx=x+(cardWidth-6)/2, cy=264;
            const colorIndex=answer.indexOf(i);
            const color=done&&colorIndex>=0?colors[colorIndex]:'#a6bfcb';
            drawing+=`<g class="shape-option" data-choice="${i}" role="button" tabindex="${done?-1:0}" aria-label="${i+1}ばん" aria-pressed="${chosen.has(i)}">
                <rect x="${x}" y="193" width="${cardWidth-6}" height="139" rx="14"/>
                <text x="${x+12}" y="214" class="choice-no">${i+1}</text>
                <g transform="rotate(${rotations[i]*360/steps} ${cx} ${cy})">${drawSilhouette(shapes[i],cx,cy,scale,color)}</g>
                <text x="${cx}" y="326" class="choice-mark">${done&&colorIndex>=0?'✓':chosen.has(i)?'●':''}</text></g>`;
            if(rotate&&!done){
                drawing+=`<g class="shape-option" data-turn="${i}" role="button" tabindex="0" aria-label="${i+1}ばんを まわす">
                    <rect x="${x}" y="336" width="${cardWidth-6}" height="45" rx="11"/>
                    <text x="${cx}" y="365" text-anchor="middle" fill="#255870" font-size="20">↻ まわす</text></g>`;
            }
        });
        art.innerHTML=svg(width,rotate?386:338,drawing);
        art.querySelectorAll('[data-choice]').forEach((node,i)=>bindChoice(node,()=>{
            if(done)return;
            if(chosen.has(i))chosen.delete(i);
            else if(hiddenCount||chosen.size<answer.length)chosen.add(i);
            else {msg.textContent='えらんだ ものを タップすると はずせるよ。';return;}
            msg.textContent='';
            paint();
            art.querySelectorAll('[data-choice]')[i].focus({preventScroll:true});
        }));
        art.querySelectorAll('[data-turn]').forEach((node,i)=>bindChoice(node,()=>{
            rotations[i]=(rotations[i]+1)%steps;
            paint();
            art.querySelectorAll('[data-turn]')[i].focus({preventScroll:true});
        }));
        confirm.textContent=done||hiddenCount?'けってい':`けってい（${chosen.size}／${answer.length}）`;
        confirm.disabled=done||!maySubmit();
    }
    paint();
}
