import { Card } from './card';
import { CARD_SUIT } from './common';
import { shuffleArray } from './utils';

export class Deck {
    #cards;
    #drawPile;
    #discardPile;

    constructor() {
        this.#cards = [];
        this.#drawPile = [];
        this.#discardPile = [];
        this.#createDeck();
        this.reset();
    }

    get cards() {return this.#cards;}

    get drawPile() {return this.#drawPile;}

    get discardPile() {return this.#discardPile;}

    reset() {
        this.#discardPile = [];
        this.#drawPile = [...this.#cards];
        this.shuffle();
    }

    shuffle() {
        shuffleArray(this.#drawPile);
    }

    draw() {
        return this.#drawPile.shift();
    }

    shuffleInDiscardPile() {
        this.#discardPile.forEach((card) => {
            card.flip();
            this.#drawPile.push(card);
        });
        this.#discardPile = [];
    }

    #createDeck() {
        Object.values(CARD_SUIT).forEach((suit) => {
            for (let i = 1; i < 14; i++) {
                this.#cards.push(new Card(suit, i));
            }
        });
    }
}