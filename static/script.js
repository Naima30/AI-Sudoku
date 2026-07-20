let originalBoard = [];
let timer = 0;
let interval = null;
let mistakes = 0;

window.onload = function () {
    newGame();
};

function startTimer() {
    clearInterval(interval);
    timer = 0;

    interval = setInterval(() => {
        timer++;

        const min = String(Math.floor(timer / 60)).padStart(2, "0");
        const sec = String(timer % 60).padStart(2, "0");

        document.getElementById("time").innerText = `${min}:${sec}`;
    }, 1000);
}

async function newGame() {

    const difficulty = document.getElementById("difficulty").value;

    const response = await fetch("/new_game", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            difficulty: difficulty
        })
    });

    const board = await response.json();

    originalBoard = JSON.parse(JSON.stringify(board));

    mistakes = 0;
    document.getElementById("mistakes").innerText = "0";
    document.getElementById("message").innerHTML = "";

    drawBoard(board);

    startTimer();
}

function drawBoard(board) {

    const grid = document.getElementById("board");

    grid.innerHTML = "";

    for (let i = 0; i < 9; i++) {

        for (let j = 0; j < 9; j++) {

            const input = document.createElement("input");

            input.className = "cell";

            input.maxLength = 1;

            if (board[i][j] !== 0) {

                input.value = board[i][j];
                input.readOnly = true;
                input.classList.add("fixed");

            } else {

                input.addEventListener("input", function () {

                    this.value = this.value.replace(/[^1-9]/g, "");

                });

            }

            grid.appendChild(input);
        }
    }
}

function getBoard() {

    const cells = document.querySelectorAll(".cell");

    const board = [];

    let index = 0;

    for (let i = 0; i < 9; i++) {

        const row = [];

        for (let j = 0; j < 9; j++) {

            let value = parseInt(cells[index].value);

            if (isNaN(value))
                value = 0;

            row.push(value);

            index++;
        }

        board.push(row);
    }

    return board;
}

async function solveBoard() {

    document.getElementById("message").innerHTML = "🤖 AI is solving...";

    const response = await fetch("/solve", {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({
            board: getBoard()
        })

    });

    const result = await response.json();

    if (result.success) {

        drawBoard(result.board);

        clearInterval(interval);

        document.getElementById("message").innerHTML =
            "🎉 Puzzle Solved!";

    } else {

        document.getElementById("message").innerHTML =
            "❌ No Solution Found";

    }

}

async function getHint() {

    const response = await fetch("/hint", {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({
            board: getBoard()
        })

    });

    const result = await response.json();

    if (!result.success) {

        alert("No hint available.");

        return;
    }

    const cells = document.querySelectorAll(".cell");

    const index = result.row * 9 + result.col;

    cells[index].value = result.value;

    cells[index].style.background = "#d1fae5";
}

function resetBoard() {

    drawBoard(originalBoard);

    mistakes = 0;

    document.getElementById("mistakes").innerText = "0";

    document.getElementById("message").innerHTML = "";

    startTimer();
}

async function checkBoard() {

    const response = await fetch("/check", {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({
            board: getBoard()
        })

    });

    const result = await response.json();

    const cells = document.querySelectorAll(".cell");

    cells.forEach(cell => {

        if (!cell.classList.contains("fixed")) {

            cell.style.background = "white";

        }

    });

    if (result.correct) {

        clearInterval(interval);

        document.getElementById("message").innerHTML =
            "🏆 Congratulations!";

        document.getElementById("message").style.color = "green";

        return;
    }

    if (result.mistakes.length > 0) {

        result.mistakes.forEach(item => {

            const index = item.row * 9 + item.col;

            cells[index].style.background = "#fecaca";

        });

        mistakes++;

        document.getElementById("mistakes").innerText = mistakes;

        if (mistakes >= 3) {

            clearInterval(interval);

            alert("Game Over! You made 3 mistakes.");

            document.getElementById("message").innerHTML =
                "💀 Game Over";

            return;
        }

    } else {

        document.getElementById("message").innerHTML =
            "Keep going!";

    }

}