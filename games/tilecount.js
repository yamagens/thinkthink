function tilecount() {
    const {kind,tiles}=bank.tilecount[L][Q-1];
    const target=silhouette(tiles,kind);
    const unit=silhouette([[0,0,0]],kind);
    const scale=Math.min(100,395/target.width,196/target.height);
    let chosen=null;
    function paint(){
        const seams=done?`<path d="${target.fill}" stroke="#b2563c" stroke-dasharray="5 4" stroke-width="1.8" vector-effect="non-scaling-stroke" fill="none"/>`:'';
        art.innerHTML=svg(840,295,`<text x="420" y="27" class="prompt">ひだりの さんかくが なんまい いるかな？</text>
            <rect x="62" y="58" width="210" height="218" rx="14" fill="#f2f8fa" stroke="#bdd4de"/>
            ${drawSilhouette(unit,167,169,scale,'#34576a')}
            <text x="337" y="179" class="flow-arrow">→</text>
            ${drawSilhouette(target,594,163,scale,done?'#f8e4b5':'#fff',seams)}`);
    }
    const count=tiles.length;
    const pool=Array.from({length:Math.max(12,count+4)},(_,i)=>i+1).filter(v=>v!==count&&Math.abs(v-count)<=4);
    const values=[count,...shuffle(pool).slice(0,L<2?3:5)].sort((a,b)=>a-b);
    const options=values.map(value=>{
        const button=btn(value+'まい',()=>{
            if(done)return;
            chosen=value;
            options.forEach((b,i)=>b.setAttribute('aria-pressed',String(values[i]===chosen)));
            confirm.disabled=false;
        });
        button.setAttribute('aria-pressed','false');
        return button;
    });
    const confirm=btn('けってい',()=>{
        if(done||chosen===null)return;
        finish(chosen===count,`さんかく ${count}まい。`);
        options.forEach(b=>b.disabled=true);
        confirm.disabled=true;
        paint();
    });
    confirm.disabled=true;
    paint();
}
