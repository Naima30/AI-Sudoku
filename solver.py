import copy

class SudokuSolver:

    def __init__(self, board):
        self.board = copy.deepcopy(board)

    # --------------------------
    # Check if placing num is valid
    # --------------------------
    def is_valid(self, row, col, num):

        # Row
        for j in range(9):
            if self.board[row][j] == num:
                return False

        # Column
        for i in range(9):
            if self.board[i][col] == num:
                return False

        # 3×3 Box
        start_row = (row // 3) * 3
        start_col = (col // 3) * 3

        for i in range(start_row, start_row + 3):
            for j in range(start_col, start_col + 3):
                if self.board[i][j] == num:
                    return False

        return True

    # --------------------------
    # Domain of a variable
    # --------------------------
    def get_domain(self, row, col):

        domain = []

        for num in range(1, 10):
            if self.is_valid(row, col, num):
                domain.append(num)

        return domain

    # --------------------------
    # MRV Heuristic
    # --------------------------
    def find_unassigned(self):

        best = None
        smallest = 10

        for i in range(9):
            for j in range(9):

                if self.board[i][j] == 0:

                    domain = self.get_domain(i, j)

                    if len(domain) < smallest:
                        smallest = len(domain)
                        best = (i, j)

        return best

    # --------------------------
    # Backtracking Search
    # --------------------------
    def solve(self):

        position = self.find_unassigned()

        if position is None:
            return True

        row, col = position

        domain = self.get_domain(row, col)

        for value in domain:

            self.board[row][col] = value

            if self.solve():
                return True

            self.board[row][col] = 0

        return False

    # --------------------------
    # Hint
    # --------------------------
    def get_hint(self):

        original = copy.deepcopy(self.board)

        if not self.solve():
            return None

        for i in range(9):
            for j in range(9):

                if original[i][j] == 0:
                    return (i, j, self.board[i][j])

        return None