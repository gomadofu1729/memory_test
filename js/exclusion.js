const set_name= document.getElementById("set-name");
const confirm= document.getElementById("confirm");
const add= document.getElementById("add");
const setting= document.getElementById("setting");
const exclude_table= document.getElementById("exclude-table");
const body_menu= document.getElementById("body-menu");
const exclude_delete= document.getElementById("exclude-delete");
const exclude_undelete= document.getElementById("exclude-undelete");
const add_menu= document.getElementById("add-menu");
const add_card_input= document.getElementById("add-card-input");
const add_cardlist= document.getElementById("add-cardlist");
const add_method_input= document.getElementById("add-method-input");
const add_methodlist= document.getElementById("add-methodlist");
const add_display= document.getElementById("add-display");
const add_confirm= document.getElementById("add-confirm");
const add_close= document.getElementById("add-close");

let カードセット;
let セットID;
let 仮カードセット;
let 指定カードID;
let 指定方式ID;
let 指定行;
let 削除予定= new Set();
function construct_table(){
    exclude_table.innerHTML= "";
    for(const [カードID, 履歴_カード] of Object.entries(仮カードセット.histories)){
        const カード= 仮カードセット.cards.find((か) => か.id==カードID);
        for(const [方式ID, 履歴] of Object.entries(履歴_カード)){
            const 方式= 仮カードセット.methods.find((ほ) => ほ.id==方式ID);
            if(! カード.data[方式.Qfield]){continue;}
            if(! カード.data[方式.Afield]){continue;}
            if(! 履歴.elim){continue;}

            const 行= document.createElement("tr");
            行.dataset.cardId= カードID;
            行.dataset.methodId= 方式ID;
            if(削除予定.has(`${カードID} / ${方式ID}`)){
                行.classList.add("for-delete");
            }else if(! カードセット.histories[カードID][方式ID].elim){
                行.classList.add("added");
            }

            const カードIDセル= document.createElement("td");
            カードIDセル.textContent= カードID;
            行.appendChild(カードIDセル);

            const 出題フィールドセル= document.createElement("td");
            const 出題フィールド= 仮カードセット.fields.find((ふ) => ふ.id === 方式.Qfield);
            出題フィールドセル.textContent= 出題フィールド.name;
            行.appendChild(出題フィールドセル);

            const 解答フィールドセル= document.createElement("td");
            const 解答フィールド= カードセット.fields.find((ふ) => ふ.id === 方式.Afield);
            解答フィールドセル.textContent= 解答フィールド.name;
            行.appendChild(解答フィールドセル);

            const 問題文セル= document.createElement("td");
            問題文セル.textContent= 方式.Qtext;
            行.appendChild(問題文セル);

            const 問題セル= document.createElement("td");
            問題セル.textContent= カード.data[方式.Qfield];
            行.appendChild(問題セル);

            const 解答セル= document.createElement("td");
            解答セル.textContent= カード.data[方式.Afield];
            行.appendChild(解答セル);

            exclude_table.appendChild(行);
        }
    }
}
function make_add_display(){
    add_display.textContent= "--";
    カード= 仮カードセット.cards.find((か) => か.id== add_card_input.value);
    if(!カード){return;}
    
    方式= 仮カードセット.methods.find((ほ) => ほ.id== add_method_input.value);
    if(!方式){return;}
    if(!カード.data[方式.Qfield]){return;}
    if(!カード.data[方式.Afield]){return;}
    
    add_display.textContent= `${カード.data[方式.Qfield]} => ${カード.data[方式.Afield]}`;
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
    set_name.textContent= カードセット.name;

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
        }
    }
    
    for(const カード of カードセット.cards){
        const 選択肢= document.createElement("option");
        選択肢.value= カード.id;
        add_cardlist.appendChild(選択肢);
    }
    for(const 方式 of カードセット.methods){
        const 選択肢= document.createElement("option");
        選択肢.value= 方式.id;
        add_methodlist.appendChild(選択肢);
    }

    仮カードセット= structuredClone(カードセット);
    construct_table();
    for (const よ of 初期化待ち達) {
        よ.disabled = false;
    }
}
OP();

exclude_table.addEventListener("click", (event)=>{
    const 対象行= event.target.closest(("tr"));
    const 対象カード= 対象行.dataset.cardId;
    const 対象方式= 対象行.dataset.methodId;
    
    if(対象行.classList.contains("for-delete")){
        body_menu.classList.add("menu-deleted");
    }else{
        body_menu.classList.add("menu-free");
    }
    指定カードID= 対象カード;
    指定方式ID= 対象方式;
    body_menu.classList.add("vertical");
    body_menu.style.left = `${event.clientX}px`;
    body_menu.style.top = `${event.clientY}px`;
});
document.addEventListener("click", (event)=>{
    if(!event.target.closest(".pop-up") && !event.target.closest("#exclude-table")){
        if(body_menu.classList.contains("menu-editing")){
            Qtext_restore.click();
        }
        body_menu.classList.remove("vertical", "menu-free", "menu-deleted");
    }
});

exclude_delete.addEventListener("click", ()=>{
    body_menu.classList.remove("menu-free");
    body_menu.classList.add("menu-deleted");
    削除予定.add(`${指定カードID} / ${指定方式ID}`);
    construct_table();
})
exclude_undelete.addEventListener("click", ()=>{
    body_menu.classList.remove("menu-deleted");
    body_menu.classList.add("menu-free");
    削除予定.delete(`${指定カードID} / ${指定方式ID}`);
    construct_table();
});

confirm.addEventListener("click", async ()=>{
    for(const [カードID, 履歴_カード] of Object.entries(仮カードセット.histories)){
        for(const [方式ID, 履歴] of Object.entries(履歴_カード)){
            if(削除予定.has(`${カードID} / ${方式ID}`)){
                履歴.elim= false;
            }
        }
    }
    await 倉庫番.store(仮カードセット);
    location.reload();
});

setting.addEventListener("click", ()=>{
    船頭.setting(セットID);
});
add.addEventListener("click", ()=>{
    add_menu.classList.add("vertical");
    add_card_input.value="";
    add_method_input.value="";
    add_display.textContent="";
});

add_card_input.addEventListener("input", make_add_display);
add_method_input.addEventListener("input", make_add_display);

add_confirm.addEventListener("click", ()=>{
    if(add_display.textContent==""){return;}

    仮カードセット.histories[add_card_input.value][add_method_input.value].elim= true;
    construct_table();
});
add_close.addEventListener("click", ()=>{
    add_menu.classList.remove("vertical");
})