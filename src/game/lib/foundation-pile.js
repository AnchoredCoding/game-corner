import { CARD_SUIT } from "./common";

export class FoundationPile {
    #suit;
    #currentValue;

    constructor(suit) {
        this.#suit = suit;
        this.#currentValue = 0;
    }

    get suit() {return this.#suit;}

    get value() {return this.#currentValue;}

    reset() {this.#currentValue = 0;}

    addCard() {
        if (this.#currentValue === 13) {
            return;
        }
        this.#currentValue += 1;
    }
}