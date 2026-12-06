import { useState } from "react";
import clsx from "clsx";
const firstColour = "bg-pink-400";
const secondColour = "bg-amber-400";

const chessBoardStart = [
    ["B-Rook", "B-Knight", "B-Bishop", "B-Queen", "B-King", "B-Bishop", "B-Knight", "B-Rook"],
    ["B-Pawn", "B-Pawn", "B-Pawn", "B-Pawn", "B-Pawn", "B-Pawn", "B-Pawn", "B-Pawn"],
    ["", "", "", "", "", "", "", ""],
    ["", "", "", "", "", "", "", ""],
    ["", "", "", "", "", "", "", ""],
    ["", "", "", "", "", "", "", ""],
    ["W-Pawn", "W-Pawn", "W-Pawn", "W-Pawn", "W-Pawn", "W-Pawn", "W-Pawn", "W-Pawn"],
    ["W-Rook", "W-Knight", "W-Bishop", "W-Queen", "W-King", "W-Bishop", "W-Knight", "W-Rook"]
];

function arrayInArray(majorArray, minorArray) {
    return majorArray.some(subArray => 
        subArray.every((value, i) => value === minorArray[i])
    );
}

function outOfBounds(row=0, column=0) { // This is zero indexed
    if (row > 7 || column > 7 || row < 0 || column < 0) {
        return true;
    }
    return false;
}

function Chess() {
    const [chessBoard, setChessBoard] = useState(chessBoardStart);
    const [flipBoard, setFlipBoard] = useState(false);
    const [pieceSelected, setPieceSelected] = useState();
    const [pieceSelectedPosition, setPieceSelectedPosition] = useState();
    const [validMoves, setValidMoves] = useState([]);
    const [personToPlay, setPersonToPlay] = useState("W"); // W or B
    const [enPassantMoves, setEnPassantMoves] = useState([]);
    const [promotePiecePanel, setPromotePiecePanel] = useState(false);
    const [wouldBeDoublePawnMoves, setWouldBeDoublePawnMoves] = useState([]);
    const [lastWouldBeDoublePawnMoves, setLastWouldBeDoublePawnMoves] = useState([]);
    const [lastPlay, setLastPlay] = useState({
        "piece": "",
        "moved-pawn-double": false,
        "moved-to": [], // col, row
        "person": "" // W or B
    });

    const goFlipBoard = () => {
        flipBoard ? setFlipBoard(false) : setFlipBoard(true);
    }
    const resetBoard = () => {
        setChessBoard(chessBoardStart);
        setValidMoves([]);
        setPieceSelectedPosition(null);
        setPieceSelected(null);
        setPersonToPlay("W");
    }

    const otherPerson = () => {
        if (personToPlay === "W") {
            return "B"
        }
        return "W"
    }

    const otherPersonPiece = (row, column) => {
        if (outOfBounds(row, column)) return false;
        if (chessBoard[column][row].startsWith(otherPerson())) {
            return true;
        }
        return false;
    }

    const ownPersonPiece = (row, column) => {
        if (outOfBounds(row, column)) return false;
        if (chessBoard[column][row].startsWith(personToPlay)) {
            return true;
        }
        return false;
    }

    const aPiece = (row, column) => {
        if (outOfBounds(row, column)) return true;
        if (chessBoard[column][row] !== "") {
            return true;
        }
        return false;
    }

    const promotePiece = (piece) => {
        const positionToChange = lastPlay["moved-to"];
        const oldBoard = [...chessBoard];
        oldBoard[positionToChange[0]][positionToChange[1]] = `${lastPlay.person}-${piece}`;
        setPromotePiecePanel(false);
        setChessBoard(oldBoard);
        if (lastPlay.person === 'W') {
            setPersonToPlay('B');
        } else {
            setPersonToPlay('W');
        }
    }

    const movePiece = (move) => { // col, row
        const newBoard = [];
        let enPassant = false;
        let enPassantKill;
        let openPromotionPanel = false;
        if ((pieceSelected === 'W-Pawn' && move[0] === 0) || (pieceSelected === 'B-Pawn' && move[0] === 7)) {
            openPromotionPanel = true;
            setPromotePiecePanel(true);
        }

        if (enPassantMoves.length && move[0] === enPassantMoves[0] && move[1] === enPassantMoves[1]) {
            enPassant = true;
            // different if black or white did it as the pawns move in different directions
            if (personToPlay === "W") {
                enPassantKill = [move[0]+1, move[1]]; // col, row
            } else {
                enPassantKill = [move[0]-1, move[1]];
            }
        }

        for (let column = 0; column < 8; column++) {
            const currentRow = [];
            for (let row = 0; row < 8; row++) {
                if (move[0] === column && move[1] === row) {
                    currentRow.push(pieceSelected);
                } else if (column * 8 + row === pieceSelectedPosition) {
                    currentRow.push("");
                } else if (enPassant && column === enPassantKill[0] && row === enPassantKill[1]) {
                    currentRow.push("");
                } 
                else {
                    currentRow.push(chessBoard[column][row]);
                }
            }
            newBoard.push(currentRow);
        }
        setEnPassantMoves([]);
        setLastPlay({piece: pieceSelected, "moved-to": move, "person": personToPlay});
        setValidMoves([]);
        if (openPromotionPanel) {
            setPersonToPlay(null);
        } else {
            setPersonToPlay(otherPerson());
        }
        setLastWouldBeDoublePawnMoves(wouldBeDoublePawnMoves);
        setWouldBeDoublePawnMoves([]);
        setChessBoard(newBoard);
    }

    const moveHorizontally = (potentialMoves, row, column) => {
        const directions = [[0, 1], [1, 0], [-1, 0], [0, -1]]; // row, col, four cardinal directions
        for (const direction of directions) {
            let hasMoves = true;
            let index = 1;
            const rowMultiplier = direction[0];
            const columnMultiplier = direction[1];
            while (hasMoves) { // Exit if none can move, as in no directions have valid ones
                hasMoves = false;
                if (!outOfBounds(row-index*rowMultiplier, column-index*columnMultiplier)) {
                    if (otherPersonPiece(row-index*rowMultiplier, column-index*columnMultiplier)) {
                        potentialMoves.push([column-index*columnMultiplier, row-index*rowMultiplier]);
                        break;
                    } else if (aPiece(row-index*rowMultiplier, column-index*columnMultiplier)) {
                        break;
                    } else {
                        hasMoves = true;
                        potentialMoves.push([column-index*columnMultiplier, row-index*rowMultiplier]);
                    }
                }
                index++;
            }
        }   
    }

    const moveDiagonally = (potentialMoves, row, column) => {
        const directions = [[1, 1], [1, -1], [-1, -1], [-1, 1]]; // row, col
        for (const direction of directions) {
            let hasMoves = true;
            let index = 1;
            const rowMultiplier = direction[0];
            const columnMultiplier = direction[1];
            while (hasMoves) { // Exit if none can move, as in no directions have valid ones
                hasMoves = false;
                if (!outOfBounds(row-index*rowMultiplier, column-index*columnMultiplier)) {
                    if (otherPersonPiece(row-index*rowMultiplier, column-index*columnMultiplier)) {
                        potentialMoves.push([column-index*columnMultiplier, row-index*rowMultiplier]);
                        break;
                    } else if (aPiece(row-index*rowMultiplier, column-index*columnMultiplier)) {
                        break;
                    } else {
                        hasMoves = true;
                        potentialMoves.push([column-index*columnMultiplier, row-index*rowMultiplier]);
                    }
                }
                index++;
            }
        }
    }

    const selectPiece = (index) => {
        const column = Math.trunc(index / 8);
        const row = index % 8;
        const piece = chessBoard[column][row];
        const potentialMoves = [];
        if (piece.startsWith(personToPlay)) {
            setPieceSelectedPosition(index);
            setPieceSelected(piece);
            if (piece.endsWith("Pawn")) {
                for (let i = 1; i <= 2; i++) {
                    // Break if moved and index is 2
                    if (personToPlay === "W" && i === 2 && column !== 6) {
                        break;
                    } else if (personToPlay === "B" && i === 2 && column !== 1) {
                        break;
                    }
                    // Needs to be different for which way the pawns go                    
                    let newColumn;
                    if (personToPlay === "W") {
                        newColumn = column - i;
                    } else {
                        newColumn = column + i;
                    }
                    if (outOfBounds(row, newColumn)) break;
                    const pieceAtPosition = chessBoard[newColumn][row];
                    // en passant
                    // needs to be right after last move
                    // needs to move 2 spaces
                    // empty space
                    // must be a pawn that moved

                    // let's check for a left en passant
                    if (!outOfBounds(row-1, column) && chessBoard[newColumn][row-1] === "" && lastPlay["piece"].endsWith("Pawn") && lastPlay["moved-to"][0] === column && lastPlay["moved-to"][1] === row-1 && arrayInArray(lastWouldBeDoublePawnMoves, lastPlay["moved-to"])) {
                        potentialMoves.push([newColumn, row-1]);
                        setEnPassantMoves([newColumn, row-1]);
                        
                    } // check for right en passant
                    if (!outOfBounds(row+1, column) && chessBoard[newColumn][row+1] === "" && lastPlay["piece"].endsWith("Pawn") && lastPlay["moved-to"][0] === column && lastPlay["moved-to"][1] === row+1 && arrayInArray(lastWouldBeDoublePawnMoves, lastPlay["moved-to"])) {
                        potentialMoves.push([newColumn, row+1]);
                        setEnPassantMoves([newColumn, row-1]);
                    }

                    if (pieceAtPosition === "") {
                        // check if can move up
                        potentialMoves.push([newColumn, row]);
                        if (i == 2) {
                            setWouldBeDoublePawnMoves([...wouldBeDoublePawnMoves, [newColumn, row]]);
                        }
                    }
                    if (i === 1) {
                        // check if can capture piece
                        
                        // first check the left
                        if (otherPersonPiece(row-1, newColumn)) {
                            potentialMoves.push([newColumn, row-1]);
                        }
                        if (otherPersonPiece(row+1, newColumn)) {
                            potentialMoves.push([newColumn, row+1]);
                        }

                    }
                }
            } else if (piece.endsWith("Bishop")) {
                // Bishops move diagnonally, we have four directions they can move in
                // blocked by pieces
                moveDiagonally(potentialMoves, row, column);
            } else if (piece.endsWith("Rook")) {
                moveHorizontally(potentialMoves, row, column);
            } else if (piece.endsWith("Queen")) {
                moveDiagonally(potentialMoves, row, column);
                moveHorizontally(potentialMoves, row, column);
            } else if (piece.endsWith("King")) {
                // Move around one space, thats it, dumb piece
                const directions = [[1, 1], [1, -1], [-1, -1], [-1, 1], [0, 1], [1, 0], [-1, 0], [0, -1]]; // row, col
                for (const direction of directions) {
                    let index = 1;
                    const rowMultiplier = direction[0];
                    const columnMultiplier = direction[1];
                    if (!outOfBounds(row-index*rowMultiplier, column-index*columnMultiplier)) {
                        if (otherPersonPiece(row-index*rowMultiplier, column-index*columnMultiplier)) {
                            potentialMoves.push([column-index*columnMultiplier, row-index*rowMultiplier]);
                        } else if (aPiece(row-index*rowMultiplier, column-index*columnMultiplier)) {
                            
                        } else {
                            potentialMoves.push([column-index*columnMultiplier, row-index*rowMultiplier]);
                        }
                    }
                    index++;
                }
            } else if (piece.endsWith("Knight")) {
                // So our horsey goes up/down/left/right 2 spaces and then up/down 1
                const knightyMoves = [[row+2, column-1], [row+2, column+1], [row-2, column-1], [row-2, column+1], [row+1, column-2], [row+1, column+2], [row-1, column-2], [row-1, column+2]]; // row, col
                for (const knightMove of knightyMoves) {
                    if (!outOfBounds(knightMove[0], knightyMoves[1]) && !ownPersonPiece(knightMove[0], knightMove[1])) {
                        potentialMoves.push([knightMove[1], knightMove[0]]);
                    };
                }
            }

        } else {
            setPieceSelectedPosition(null);
            setPieceSelected(null);
        }
        

        setValidMoves(potentialMoves);
    }

    return (
        <div className="flex flex-col items-center h-svh gap-3 pt-5 bg-linear-to-tr from-blue-600 to-green-500">
            <h1 className="text-5xl font-extrabold text-yellow-200">Chess</h1>
            <p className="text-center text-2xl font-large pb-3 text-yellow-200">Play a game of chess with another person</p>
            <div className="flex items-center justify-center w-full h-fit">
            <div className="grid grid-cols-8 grid-rows-8 select-none">
                {Array.from({ length: 64 }, (_, index) => (
                    <div className={clsx("size-16", "relative", "border", "border-black", 
                    flipBoard ? (Math.trunc((63-index) / 8) + (63-index) % 8) % 2 == 0 ? firstColour : secondColour
                    :
                    (Math.trunc(index / 8) + index % 8) % 2 == 0 ? firstColour : secondColour
                    )} 
                    key={index}>
                        {
                            flipBoard ? 
                            chessBoard[Math.trunc((63-index) / 8)][(63-index) % 8] !== "" && <img src={`/chessAssets/${chessBoard[Math.trunc((63-index) / 8)][(63-index) % 8]}.svg`} className="h-full w-full cursor-pointer absolute" onClick={() => selectPiece(63-index)}/>
                            :
                            chessBoard[Math.trunc(index / 8)][index % 8] !== "" && <img src={`/chessAssets/${chessBoard[Math.trunc(index / 8)][index % 8]}.svg`} className="h-full w-full cursor-pointer absolute" onClick={() => selectPiece(index)}/>
                        }
                        {validMoves.map(move => {
                            const position = move[0] * 8 + move[1];
                            if ((flipBoard && (63-index === position)) || (!flipBoard && (position === index))) {
                                return (<div className="bg-gray-500 opacity-70 rounded-full h-full w-full cursor-pointer absolute" onClick={() => movePiece(move)}></div>)
                            }
                        })
                        }
                    </div> 
                ))}
            </div>
            {promotePiecePanel && <div className="h-full w-36 ml-5 text-yellow-200 flex flex-col gap-1 border border-black text-center rounded-lg">
                <h2 className="font-bold text-3xl">Promote</h2>
                <p className="text-lg">Choose a piece to promote to</p>
                <button className="cursor-pointer text-xl border rounded-lg p-1 m-1" onClick={() => promotePiece('Queen')}>Queen</button>
                <button className="cursor-pointer text-xl border rounded-lg p-1 m-1" onClick={() => promotePiece('Knight')}>Knight</button>
                <button className="cursor-pointer text-xl border rounded-lg p-1 m-1" onClick={() => promotePiece('Rook')}>Rook</button>
                <button className="cursor-pointer text-xl border rounded-lg p-1 m-1" onClick={() => promotePiece('Bishop')}>Bishop</button>
            </div>}
            </div>
            <div className="flex gap-3 font-semibold">
            <button className="h-12 w-36 bg-red-500 text-white text-2xl border border-white rounded-2xl cursor-pointer hover:bg-red-400" onClick={resetBoard}> Reset Board</button>
            <button className="h-12 w-36 bg-yellow-500 text-white text-2xl border border-white rounded-2xl cursor-pointer hover:bg-yellow-400" onClick={goFlipBoard}> Flip Board</button>
            </div>
        </div>
    )

}

export default Chess;