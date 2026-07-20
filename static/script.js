let originalBoard=[];

let timer=0;

let interval;

let mistakes=0;

window.onload=()=>{

    newGame();

};

function startTimer(){

    clearInterval(interval);

    timer=0;

    interval=setInterval(()=>{

        timer++;

        let m=Math.floor(timer/60);

        let s=timer%60;

        document.getElementById("time").innerHTML=

        String(m).padStart(2,'0')+":"+

        String(s).padStart(2,'0');

    },1000);

}

async function newGame(){

    let difficulty=document.getElementById("difficulty").value;

    let response=await fetch("/new_game",{

        method:"POST",

        headers:{

            "Content-Type":"application/json"

        },

        body:JSON.stringify({

            difficulty:difficulty

        })

    });

    let board=await response.json();

    originalBoard=JSON.parse(JSON.stringify(board));

    mistakes=0;

    document.getElementById("mistakes").innerHTML=mistakes;

    drawBoard(board);

    startTimer();

}

function drawBoard(board){

    let grid=document.getElementById("board");

    grid.innerHTML="";

    for(let i=0;i<9;i++){

        for(let j=0;j<9;j++){

            let input=document.createElement("input");

            input.className="cell";

            input.maxLength=1;

            if(board[i][j]!=0){

                input.value=board[i][j];

                input.readOnly=true;

                input.classList.add("fixed");

            }

            grid.appendChild(input);

        }

    }

}
function getBoard(){

    let cells=document.querySelectorAll(".cell");

    let board=[];

    let index=0;

    for(let i=0;i<9;i++){

        let row=[];

        for(let j=0;j<9;j++){

            let value=parseInt(cells[index].value);

            if(isNaN(value))
                value=0;

            row.push(value);

            index++;
        }

        board.push(row);

    }

    return board;

}

// ----------------------------
// Solve Puzzle
// ----------------------------

async function solveBoard(){

    document.getElementById("message").innerHTML="🤖 AI Solving...";

    let response=await fetch("/solve",{

        method:"POST",

        headers:{
            "Content-Type":"application/json"
        },

        body:JSON.stringify({
            board:getBoard()
        })

    });

    let result=await response.json();

    if(result.success){

        drawBoard(result.board);

        clearInterval(interval);

        document.getElementById("message").innerHTML="🎉 Puzzle Solved!";

    }
    else{

        document.getElementById("message").innerHTML="❌ No Solution";

    }

}

// ----------------------------
// Hint
// ----------------------------

async function getHint(){

    let response=await fetch("/hint",{

        method:"POST",

        headers:{
            "Content-Type":"application/json"
        },

        body:JSON.stringify({

            board:getBoard()

        })

    });

    let result=await response.json();

    if(result.success){

        let cells=document.querySelectorAll(".cell");

        let index=result.row*9+result.col;

        cells[index].value=result.value;

        cells[index].style.background="#bbf7d0";

    }

}

// ----------------------------
// Reset
// ----------------------------

function resetBoard(){

    drawBoard(originalBoard);

    mistakes=0;

    document.getElementById("mistakes").innerHTML=mistakes;

    document.getElementById("message").innerHTML="";

    startTimer();

}

// ----------------------------
// Check
// ----------------------------

async function checkBoard(){

    let response=await fetch("/check",{

        method:"POST",

        headers:{
            "Content-Type":"application/json"
        },

        body:JSON.stringify({

            board:getBoard()

        })

    });

    let result=await response.json();

    let cells=document.querySelectorAll(".cell");

    cells.forEach(cell=>{

        if(!cell.classList.contains("fixed"))
            cell.style.background="white";

    });

    if(result.correct){

        clearInterval(interval);

        document.getElementById("message").innerHTML="🏆 Congratulations!";

        document.getElementById("message").style.color="green";

        return;

    }

    result.mistakes.forEach(item=>{

        let index=item.row*9+item.col;

        cells[index].style.background="#fecaca";

    });

    mistakes++;

    document.getElementById("mistakes").innerHTML=mistakes;

    if(mistakes>=3){

        clearInterval(interval);

        document.getElementById("message").innerHTML="💀 Game Over";

        alert("You made 3 mistakes!");

    }

}