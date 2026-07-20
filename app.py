from flask import Flask, render_template, request, jsonify
from solver import SudokuSolver
from puzzles import PUZZLES
import random
import copy

app = Flask(__name__)

current_solution = None


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/new_game", methods=["POST"])
def new_game():

    global current_solution

    data = request.get_json()

    difficulty = data.get("difficulty", "easy")

    puzzle = copy.deepcopy(random.choice(PUZZLES[difficulty]))

    solver = SudokuSolver(copy.deepcopy(puzzle))
    solver.solve()

    current_solution = copy.deepcopy(solver.board)

    return jsonify(puzzle)


@app.route("/solve", methods=["POST"])
def solve():

    data = request.get_json()

    board = data["board"]

    solver = SudokuSolver(board)

    if solver.solve():

        return jsonify({
            "success": True,
            "board": solver.board
        })

    return jsonify({
        "success": False
    })


@app.route("/hint", methods=["POST"])
def hint():

    data = request.get_json()

    board = data["board"]

    solver = SudokuSolver(board)

    hint = solver.get_hint()

    if hint is None:

        return jsonify({
            "success": False
        })

    row, col, value = hint

    return jsonify({

        "success": True,
        "row": row,
        "col": col,
        "value": value

    })


@app.route("/check", methods=["POST"])
def check():

    global current_solution

    board = request.get_json()["board"]

    mistakes = []

    complete = True

    for i in range(9):
        for j in range(9):

            if board[i][j] == 0:
                complete = False

            if current_solution and board[i][j] != 0:

                if board[i][j] != current_solution[i][j]:

                    mistakes.append({

                        "row": i,
                        "col": j

                    })

    if len(mistakes) == 0 and complete:

        return jsonify({

            "correct": True,
            "mistakes": []

        })

    return jsonify({

        "correct": False,
        "mistakes": mistakes

    })


if __name__ == "__main__":
    app.run(debug=True)