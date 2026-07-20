from flask import Flask, render_template, request, jsonify
from solver import SudokuSolver
from puzzles import PUZZLES
import copy
import random

app = Flask(__name__)

current_board = []

@app.route("/")
def home():
    return render_template("index.html")


@app.route("/new_game", methods=["POST"])
def new_game():

    difficulty = request.json.get("difficulty", "easy")

    board = copy.deepcopy(random.choice(PUZZLES[difficulty]))

    global current_board
    current_board = copy.deepcopy(board)

    return jsonify(board)


@app.route("/solve", methods=["POST"])
def solve():

    board = request.json["board"]

    solver = SudokuSolver(board)

    solved = solver.solve()

    if solved:
        return jsonify({
            "success": True,
            "board": solver.board
        })

    return jsonify({
        "success": False
    })


@app.route("/hint", methods=["POST"])
def hint():

    board = request.json["board"]

    solver = SudokuSolver(board)

    hint = solver.get_hint()

    if hint:

        r, c, value = hint

        return jsonify({
            "success": True,
            "row": r,
            "col": c,
            "value": value
        })

    return jsonify({
        "success": False
    })


@app.route("/check", methods=["POST"])
def check():

    board = request.json["board"]

    solver = SudokuSolver(copy.deepcopy(board))

    solved = solver.solve()

    if not solved:
        return jsonify({"correct": False})

    solution = solver.board

    mistakes = []

    for i in range(9):
        for j in range(9):

            if board[i][j] != 0 and board[i][j] != solution[i][j]:

                mistakes.append({
                    "row": i,
                    "col": j
                })

    return jsonify({

        "correct": len(mistakes) == 0,

        "mistakes": mistakes

    })


if __name__ == "__main__":
    app.run(debug=True)