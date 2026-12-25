const setting= document.getElementById("index");
const game_setting= document.getElementById("game-setting");
const open_param= document.getElementById("open-param");
const Qtext= document.getElementById("Qtext");
const Qmain= document.getElementById("Qmain");
const answer_button= document.getElementById("answer-button");
const Answer= document.getElementById("Answer");
const Amain= document.getElementById("Amain");
const Correct= document.getElementById("Correct");
const Incorrect= document.getElementById("Incorrect");
const exclude= document.getElementById("exclude");
const parameters= document.getElementById("parameters");
const weak= document.getElementById("weak");
const weaker= document.getElementById("weaker");
const old= document.getElementById("old");
const rand= document.getElementById("rand");
const newlim= document.getElementById("newlim");
const weak_label= document.getElementById("weak-label");
const weaker_label= document.getElementById("weaker-label");
const old_label= document.getElementById("old-label");
const rand_label= document.getElementById("rand-label");
const newlim_label= document.getElementById("newlim-label");
const param_confirm= document.getElementById("param-confirm");
const param_reset= document.getElementById("param-reset");

let セットID;
let カードセット;
let 出題カード;
let 出題方式;
let 重み総和_既出;
let 重み総和_新規;
let 枚数=0;
let 最初=true;
let P={
    "weak": 20,
    "weaker": 1.5,
    "old": 0.75,
    "rand": 2.0,
    "newlim": 0.2
};
const eventI= new Event("input");
function gen_weight(履歴, 全数, 経過){
    const cool= Math.min(3, 枚数/4);
    const prog= Math.max(3, 枚数/3);

    if(経過=== null){
        let weight_weak= 1+ (P.weak-1)*Math.pow(0.5, P.weaker);
        let weight_old= 1+ P.rand*Math.log(
            1+ Math.max(0,枚数-cool)/prog
        );
        return weight_weak*weight_old;
    }
    let rate_分子=0;
    let rate_分母=0;
    for(let i=0; i<全数; i++){
        rate_分子+= Math.pow(P.old, i) * (履歴<<i & 1);
        rate_分母+= Math.pow(P.old, i);
    }
    let weight_weak= 1+ (P.weak-1)*Math.pow(
        1 - rate_分子/rate_分母,
        P.weaker
    );

    if(経過 <cool){
        return 0;
    }
    let weight_old= 1+ P.rand*Math.log(
        1+ (経過-cool)/prog
    );
    return weight_weak*weight_old;
}
function display(){
    let 新規率= 重み総和_新規/(重み総和_新規 + 重み総和_既出);
    let 新規圧縮= 1;
    let 指標= Math.random();
    if(新規率 >P.newlim && 新規率 <1){
        指標*= 重み総和_既出/(1-P.newlim);
        新規圧縮= P.newlim/新規率;
    }else{
        指標*= 重み総和_新規 + 重み総和_既出;
    }
    through: for(const カード of カードセット.cards){
        for(const 方式 of カードセット.methods){
            if(! カード.data[方式.Qfield]){continue;}
            if(! カード.data[方式.Afield]){continue;}
            let 履歴= カードセット.histories[カード.id][方式.id];
            if(履歴.elim){continue;}
            if(履歴.latest ===null){
                指標-= 履歴.weight*新規圧縮;
            }else{
                指標-= 履歴.weight;
            }
            if(指標<=0){
                出題カード= カード;
                出題方式= 方式;
                break through;
            }
        }
    }
    Qtext.textContent= 出題方式.Qtext;
    Qmain.textContent= 出題カード.data[出題方式.Qfield];
    Amain.textContent= 出題カード.data[出題方式.Afield];
}
function push(履歴, 結果){
    if(結果==-1){
        履歴.elim= true;
        枚数--;
        return;
    }
    履歴.time+= (履歴.time < 10);
    履歴.history= (履歴.history<<1 + 結果)% (0x400);
    履歴.latest= 0;
    return;
}
function calc_weight(){
    重み総和_既出=0;
    重み総和_新規=0;
    for(const カード of カードセット.cards){
        for(const 方式 of カードセット.methods){
            if(! カード.data[方式.Qfield]){continue;}
            if(! カード.data[方式.Afield]){continue;}
            let 履歴= カードセット.histories[カード.id][方式.id];
            if(履歴.elim){continue;}
            let ビット数=0;
            for(let i=0;i<履歴.time;i++){
                ビット数+= (履歴.history <<i) & 1;
            }
            if(履歴.latest != null){
                履歴.latest++;
            }
            履歴.weight= gen_weight(ビット数, 履歴.time, 履歴.latest);
            if(履歴.latest == null){
                重み総和_新規+= 履歴.weight;
            }else{
                重み総和_既出+= 履歴.weight;
            }
            
        }
    }
}

async function OP(){
    const 初期化待ち達= document.querySelectorAll(".wait");
    for (const よ of 初期化待ち達) {
        よ.disabled = true;
    }
    const params= new URLSearchParams(location.search);
    セットID= params.get("set");
    await 倉庫番.ready();
    カードセット= await 倉庫番.get(セットID);
    
    for(const カード of カードセット.cards){
        if(! カードセット.histories[カード.id]){
            カードセット.histories[カード.id]={}
        }
        for(const 方式 of カードセット.methods){
            if(! カードセット.histories[カード.id][方式.id]){
                カードセット.histories[カード.id][方式.id]={
                    "time":0,
                    "history":0,
                    "latest":null,
                    "weight":1,
                    "elim": false
                }
            }
            if(! カードセット.histories[カード.id][方式.id].elim){
                枚数++;
            }
        }
    }

    Qtext.textContent= `このセットは${カードセット.name}です`
    Qmain.textContent= "始める？"
    answer_button.textContent= "始める！"
    for (const よ of 初期化待ち達) {
        よ.disabled = false;
    }
}
OP();

answer_button.addEventListener("click", ()=>{
    if(最初){
        answer_button.textContent="解答を表示";
        calc_weight();
        display();
        最初= false;
        return;
    }
    Answer.classList.remove("hide");
    answer_button.disabled= true;
});
Correct.addEventListener("click", ()=>{
    Answer.classList.add("hide");
    answer_button.disabled= false;
    push(カードセット.histories[出題カード.id][出題方式.id], 1);
    calc_weight();
    display();
});
Incorrect.addEventListener("click", ()=>{
    Answer.classList.add("hide");
    answer_button.disabled= false;
    push(カードセット.histories[出題カード.id][出題方式.id], 0);
    calc_weight();
    display();
});
exclude.addEventListener("click", ()=>{
    Answer.classList.add("hide");
    answer_button.disabled= false;
    push(カードセット.histories[出題カード.id][出題方式.id], -1);
    calc_weight();
    display();
});

index.addEventListener("click", async ()=>{
    await 倉庫番.store(カードセット);
    船頭.index();
});
game_setting.addEventListener("click", ()=>{
    船頭.setting(セットID);
});
open_param.addEventListener("click", ()=>{
    parameters.classList.toggle("vertical");
})

weak.addEventListener("input", ()=>{
    weak_label.textContent= `W1:${weak.value}`;
});
weaker.addEventListener("input", ()=>{
    weaker_label.textContent= `W2:${weaker.value}`;
});
old.addEventListener("input", ()=>{
    old_label.textContent= `O:${old.value}`;
});
rand.addEventListener("input", ()=>{
    rand_label.textContent= `R:${rand.value}`;
});
newlim.addEventListener("input", ()=>{
    newlim_label.textContent= `L:${newlim.value}`;
});

param_confirm.addEventListener("click", ()=>{
    P.weak= weak.value;
    P.weaker= weaker.value;
    P.old= old.value;
    P.rand= rand.value;
    P.newlim= newlim.value
});
param_reset.addEventListener("click", ()=>{
    weak.value= 20;
    weak.dispatchEvent(eventI);
    weaker.value= 1.5;
    weaker.dispatchEvent(eventI);
    old.value= 0.75;
    old.dispatchEvent(eventI);
    rand.value= 2;
    rand.dispatchEvent(eventI);
    newlim.value= 0.2;
    newlim.dispatchEvent(eventI);
    param_confirm.click();
})