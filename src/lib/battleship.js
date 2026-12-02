import { UNKNOWN_SHIP, getSunkShips } from '@aminuose/arcade-core';

export const ROW_LABELS = 'ABCDEFGHIJ';

/** The name a player reads for a square: row letter then column number, like B4. */
export const cellName = (x, y) => `${ROW_LABELS[y]}${x + 1}`;

export const STATE_LABELS = {
	water: 'untouched',
	ship: 'your ship',
	miss: 'miss',
	hit: 'hit',
	sunk: 'sunk ship'
};

/**
 * What a square looks like. On your own board the whole board is known, so `sunk` holds
 * the names of your sunk ships; on the opponent's board a sunk ship shows its real name
 * and a hit on a ship still afloat shows UNKNOWN_SHIP.
 */
export function cellState(cell, own, sunk) {
	if (!cell.shot) return own && cell.ship ? 'ship' : 'water';
	if (cell.ship === null) return 'miss';

	const isSunk = own ? sunk.includes(cell.ship) : cell.ship !== UNKNOWN_SHIP;
	return isSunk ? 'sunk' : 'hit';
}

/** Names of the ships on a board that are completely hit. */
export function sunkShips(board, own) {
	if (own) return getSunkShips(board);

	const names = board.flat().filter((cell) => cell.shot && cell.ship && cell.ship !== UNKNOWN_SHIP);
	return [...new Set(names.map((cell) => cell.ship))];
}

/** A sentence about the player's last shot. */
export function describeShot({ x, y, result, ship }) {
	const spot = cellName(x, y);
	if (result === 'sunk') return `Hit at ${spot}. You sunk their ${ship}!`;
	if (result === 'hit') return `Hit at ${spot}!`;
	return `Miss at ${spot}.`;
}
