import { Card } from "./card";
import { CARD_SUIT } from "./common";
import { Deck } from "./deck";
import { exhaustiveGuard, shuffleArray } from "./utils";

export class War {
    // Private variables
    #deck;
    #armies;
    #battlefield;
    #extendedBattlefield;
    #captures;

    constructor() {
        this.#deck = new Deck();
        this.#armies = [[], []];
        this.#battlefield = [];
        this.#extendedBattlefield = [[], []];
        this.#captures = [[], []];
        this.newGame();
    }

    get drawPile() {return this.#deck.drawPile;}

    get armies() {return this.#armies;}

    get battlefield() {return this.#battlefield;}

    get exBattlefield() {return this.#extendedBattlefield;}

    get captures() {return this.#captures;}

    newGame() {
        // reset all variables for new game
        this.#deck.reset();
        this.#armies = [[], []];
        this.#battlefield = [];
        this.#extendedBattlefield = [[], []];
        this.#captures = [[], []];
        // fill each army pile with half of the deck
        for (let i = 0; i < 52; i++) {
            const card = this.#deck.draw();
            this.#armies[i % 2].push(card);
        }
    }

    // Deploy soldier to relevant battlefield space
    deploySoldier(playerNum) {
        const card = this.#armies[playerNum].shift();
        if (card === undefined) {return false;}
        card.flip();
        this.#battlefield[playerNum] = card;
        return true;
    }

    // Shuffle the relevant capture pile into the player's army pile
    reDeploy(playerNum) {
        // Don't redeploy if the army pile isn't empty
        if (this.#armies[playerNum].length !== 0) {return false;}
        // Flip the cards back over and then push them into the army pile
        this.#captures[playerNum].forEach((card) => {
            card.flip();
            this.#armies[playerNum].push(card);
        });
        // Shuffle the new army deck
        this.#armies[playerNum] = shuffleArray(this.#armies[playerNum]);
        // Now that everything has been copied over, empty the capture array
        this.#captures[playerNum] = [];
        return true;
    }

    // Capture soldiers for player that won the round. If tie flag, also take from the exBattlefields
    captureSoldiers(playerNum, tie = false) {
        if (tie) {
            this.#extendedBattlefield.forEach((pile) => {pile.forEach((card) => {this.#captures[playerNum].push(card)});});
            this.#extendedBattlefield = [[], []];
        }
        this.#battlefield.forEach((card) => {this.#captures[playerNum].push(card)});
        this.#battlefield = [];
    }

    /* In a draw, move battlefield cards to extended battlefield and empty normal battlefield
       then set up for a tiebreaker by moving up to three army cards from each stack to the appropriate exBattlefield */
    drawBattle() {
        const p1Card = this.#battlefield[0];
        this.#extendedBattlefield[0].push(p1Card);
        const p2Card = this.#battlefield[1];
        this.#extendedBattlefield[1].push(p2Card);
        this.#battlefield = [];

        var cardsToDraw = 0;
        this.#armies.forEach((army, playerIndex) => {
            // Only take cards if there is more than 1 card in the army pile
            if (army.length > 1) {
                cardsToDraw = Math.min(army.length - 1, 3);
                for (let i = 0; i < cardsToDraw; i++) {
                    const card = this.#armies[playerIndex].shift();
                    if (card === undefined) {return i;}
                    this.#extendedBattlefield[playerIndex].push(card);
                }
            }
        });
        return cardsToDraw;
    }

    captureTie(playerNum) {
        this.#extendedBattlefield[0].forEach((card) => this.#captures[playerNum].push(card));
        this.#extendedBattlefield[1].forEach((card) => this.#captures[playerNum].push(card));
        this.#extendedBattlefield[0] = [];
        this.#extendedBattlefield[1] = [];
    }

    emptyBattlefield() {return this.#battlefield.length === 0;}

    whoWon() {
        // Need to force ace to be high here
        if (this.#battlefield[0].value === 1 || this.#battlefield[1].value === 1) {
            // If there's an ace, its the lowest value so the signs get flipped
            if (this.#battlefield[0].value < this.#battlefield[1].value) {return 0;}
            else if (this.#battlefield[0].value > this.#battlefield[1].value) {return 1;}
            else {return 2;}
        } else {
            if (this.#battlefield[0].value > this.#battlefield[1].value) {return 0;}
            else if (this.#battlefield[0].value < this.#battlefield[1].value) {return 1;}
            else {return 2;}
        }
    }
}