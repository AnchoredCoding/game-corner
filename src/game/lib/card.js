import { CARD_SUIT_COLOR, CARD_SUIT, CARD_SUIT_TO_COLOR } from "./common";

export class Card {
    #suit;
    #value;
    #faceUp;

    constructor(suit, value, isFaceUp = false) {
        this.#faceUp = isFaceUp;
        this.#suit = suit;
        this.#value = value;
    }

    get suit() {return this.#suit;}

    get value() {return this.#value;}

    get isFaceUp() {return this.#faceUp;}

    get color() {return CARD_SUIT_TO_COLOR[this.#suit];}

    flip() {
        this.#faceUp = !this.#faceUp;
    }
}