const setting= document.getElementById("index");
const game_setting= document.getElementById("game-setting");
const Qtext= document.getElementById("Qtext");
const Qmain= document.getElementById("Qmain");
const Amain= document.getElementById("Amain");
const answer_button= document.getElementById("answer-button");
const Answer= document.getElementById("Answer");
const Correct= document.getElementById("Correct");
const Incorrect= document.getElementById("Incorrect");
const exclude= document.getElementById("exclude");

let セットID;
let カードセット;
let 重み総和;
function push(history, result){
    if result==-1{
        history.elim= true;
        return;
    }
    history.time+= (history.time < 10);
    history.weight-= (history.history>= 0x200);
    history.weight+= result;
    history.history= (history.history<<1 + result)% (0x400);
    return;
}
function recal(){
    for(const カード of カードセット.cards){
        for(const 方式 of カードセット.fields){
            if(! カードセット.histories[カード.id][方式.id].elim){
                重み総和+= カードセット.histories[カード.id][方式.id].weight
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
        for(const 方式 of カードセット.fields){
            if(! カードセット.histories[カード.id][方式.id]){
                カードセット.histories[カード.id][方式.id]={
                    "time":0,
                    "history":0,
                    "weight":1,
                    "elim": false
                }
            }
        }
    }

    Qtext.textContent= `このセットは${カードセット.name}です`
    Qmain.textContent= "始める？"
    Amain.textContent= "始める！"
    for (const よ of 初期化待ち達) {
        よ.disabled = false;
    }
}
OP();

