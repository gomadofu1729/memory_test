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
async function OP(){
    const 初期化待ち達= document.querySelectorAll(".wait");
    for (const よ of 初期化待ち達) {
        よ.disabled = true;
    }
    const params= new URLSearchParams(location.search);
    セットID= params.get("set");
    await 倉庫番.ready();
    カードセット= await 倉庫番.get(セットID);
    
    Qtext.textContent= `このセットは${カードセット.name}です`
    Qmain.textContent= "始める？"
    Amain.textContent= "始める！"
    for (const よ of 初期化待ち達) {
        よ.disabled = false;
    }
}
OP();