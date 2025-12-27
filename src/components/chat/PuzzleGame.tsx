import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { RefreshCw, Trophy, ArrowLeft } from "lucide-react";

interface PuzzleGameProps {
  onComplete: () => void;
}

const PuzzleGame = ({ onComplete }: PuzzleGameProps) => {
  const [tiles, setTiles] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [isComplete, setIsComplete] = useState(false);

  const initGame = () => {
    // Create shuffled 3x3 sliding puzzle (numbers 1-8, 0 is empty)
    let nums = [1, 2, 3, 4, 5, 6, 7, 8, 0];
    // Shuffle until solvable
    do {
      nums = nums.sort(() => Math.random() - 0.5);
    } while (!isSolvable(nums) || isCompleted(nums));
    setTiles(nums);
    setMoves(0);
    setIsComplete(false);
  };

  const isSolvable = (puzzle: number[]) => {
    let inversions = 0;
    for (let i = 0; i < puzzle.length - 1; i++) {
      for (let j = i + 1; j < puzzle.length; j++) {
        if (puzzle[i] && puzzle[j] && puzzle[i] > puzzle[j]) {
          inversions++;
        }
      }
    }
    return inversions % 2 === 0;
  };

  const isCompleted = (puzzle: number[]) => {
    const solution = [1, 2, 3, 4, 5, 6, 7, 8, 0];
    return puzzle.every((val, idx) => val === solution[idx]);
  };

  useEffect(() => {
    initGame();
  }, []);

  useEffect(() => {
    if (tiles.length && isCompleted(tiles)) {
      setIsComplete(true);
    }
  }, [tiles]);

  const handleTileClick = (index: number) => {
    if (isComplete || tiles[index] === 0) return;

    const emptyIndex = tiles.indexOf(0);
    const row = Math.floor(index / 3);
    const col = index % 3;
    const emptyRow = Math.floor(emptyIndex / 3);
    const emptyCol = emptyIndex % 3;

    // Check if adjacent to empty
    const isAdjacent =
      (Math.abs(row - emptyRow) === 1 && col === emptyCol) ||
      (Math.abs(col - emptyCol) === 1 && row === emptyRow);

    if (isAdjacent) {
      const newTiles = [...tiles];
      [newTiles[index], newTiles[emptyIndex]] = [newTiles[emptyIndex], newTiles[index]];
      setTiles(newTiles);
      setMoves((m) => m + 1);
    }
  };

  return (
    <Card className="p-6 bg-card border-border/50">
      <div className="flex items-center justify-between mb-6">
        <Button variant="ghost" size="sm" onClick={onComplete} className="gap-2">
          <ArrowLeft className="w-4 h-4" />
          Back to Chat
        </Button>
        <div className="text-sm text-muted-foreground">Moves: {moves}</div>
      </div>

      <h2 className="text-xl font-bold text-center text-foreground mb-4">Sliding Puzzle</h2>
      <p className="text-sm text-muted-foreground text-center mb-6">
        Arrange numbers 1-8 in order. Click tiles next to the empty space to move them.
      </p>

      {isComplete ? (
        <div className="text-center py-8 animate-scale-in">
          <Trophy className="w-16 h-16 text-warning mx-auto mb-4" />
          <h3 className="text-2xl font-bold text-foreground mb-2">Congratulations! 🎉</h3>
          <p className="text-muted-foreground mb-4">You solved it in {moves} moves!</p>
          <div className="flex gap-3 justify-center">
            <Button onClick={initGame} className="gap-2">
              <RefreshCw className="w-4 h-4" />
              Play Again
            </Button>
            <Button variant="outline" onClick={onComplete}>
              Back to Chat
            </Button>
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-2 max-w-[280px] mx-auto mb-6">
            {tiles.map((tile, index) => (
              <button
                key={index}
                onClick={() => handleTileClick(index)}
                disabled={tile === 0}
                className={`aspect-square text-2xl font-bold rounded-xl transition-all duration-200 ${
                  tile === 0
                    ? "bg-transparent"
                    : "bg-primary text-primary-foreground hover:scale-95 active:scale-90 shadow-lg"
                }`}
              >
                {tile !== 0 && tile}
              </button>
            ))}
          </div>

          <div className="flex justify-center">
            <Button variant="outline" onClick={initGame} className="gap-2">
              <RefreshCw className="w-4 h-4" />
              New Game
            </Button>
          </div>
        </>
      )}
    </Card>
  );
};

export default PuzzleGame;
