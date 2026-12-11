function assemble() {
    const {kind,choices,answer}=bank.assemble[L][Q-1];
    const shapes=choices.map(tiles=>silhouette(tiles,kind));
    const target=silhouette(answer.flatMap(i=>choices[i]),kind);
    const chosen=new Set();
    const width=860, cardWidth=Math.min(155,(width-24)/choices.length);
    const scale=Math.min(64,640/target.width,151/target.height,
        ...shapes.map(s=>Math.min((cardWidth-24)/s.width,110/s.height)));
    const colors=['#79c8bb','#f4c56f','#a7baec','#edaba2'];
    const confirm=btn('けってい',()=>{
        if(done||chosen.size!==answer.length)return;
        finish(answer.every(i=>chosen.has(i)), 'みほんの わかれめを みてね。');
        paint();
    });
    function paint() {
        const seams=done?answer.map((index,i)=>`<path d="${shapes[index].fill}" fill="${colors[i]}"/><path d="${shapes[index].edges}" fill="none" stroke="#355464" stroke-dasharray="4 3" stroke-width="1.5" vector-effect="non-scaling-stroke"/>`).join(''):'';
        let drawing=`<text x="430" y="24" class="prompt">むきは そのまま。みほんを つくる ${answer.length}まいを えらぼう</text>`;
        drawing+=drawSilhouette(target,430,116,scale,'#a6bfcb',seams);
        choices.forEach((_,i)=>{
            const x=(width-cardWidth*choices.length)/2+cardWidth*i+3;
            const colorIndex=answer.indexOf(i);
            const color=done&&colorIndex>=0?colors[colorIndex]:'#a6bfcb';
            drawing+=`<g class="shape-option" data-choice="${i}" role="button" tabindex="${done?-1:0}" aria-label="${i+1}ばん" aria-pressed="${chosen.has(i)}">
                <rect x="${x}" y="210" width="${cardWidth-6}" height="149" rx="14"/>
                <text x="${x+18}" y="234" class="choice-no">${i+1}</text>
                ${drawSilhouette(shapes[i],x+(cardWidth-6)/2,282,scale,color)}
                <text x="${x+(cardWidth-6)/2}" y="347" class="choice-mark">${done&&colorIndex>=0?'✓':chosen.has(i)?'●':''}</text></g>`;
        });
        art.innerHTML=svg(width,365,drawing);
        art.querySelectorAll('[data-choice]').forEach((node,i)=>bindChoice(node,()=>{
            if(done)return;
            if(chosen.has(i))chosen.delete(i);
            else if(chosen.size<answer.length)chosen.add(i);
            else {msg.textContent='えらんだ ものを タップすると はずせるよ。';return;}
            msg.textContent='';
            paint();
            if(document.activeElement===document.body)art.querySelectorAll('[data-choice]')[i].focus({preventScroll:true});
        }));
        confirm.textContent=done?'けってい':`けってい（${chosen.size}／${answer.length}）`;
        confirm.disabled=done||chosen.size!==answer.length;
    }
    paint();
}
