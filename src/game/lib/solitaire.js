import { Card } from "./card";
import { CARD_SUIT } from "./common";
import { Deck } from "./deck";
import { FoundationPile } from "./foundation-pile";
import { exhaustiveGuard } from "./utils";

export class Solitaire {
    #deck;
    #foundationPileSpade;
    #foundationPileClub;
    #foundationPileHeart;
    #foundationPileDiamond;
    #tableauPiles;

    constructor() {
        this.#deck = new Deck();
        this.#foundationPileClub = new FoundationPile(CARD_SUIT.CLUB);
        this.#foundationPileSpade = new FoundationPile(CARD_SUIT.SPADE);
        this.#foundationPileHeart = new FoundationPile(CARD_SUIT.HEART);
        this.#foundationPileDiamond = new FoundationPile(CARD_SUIT.DIAMOND);
        this.#tableauPiles = [[], [], [], [], [], [], []];
    }

    get drawPile() {return this.#deck.drawPile;}

    get discardPile() {return this.#deck.discardPile;}

    get tableauPiles() {return this.#tableauPiles;}

    get foundationPiles() {
        return [
            this.#foundationPileClub,
            this.#foundationPileSpade,
            this.#foundationPileHeart,
            this.#foundationPileDiamond
        ];
    }

    get wonGame() {
        return (
            this.#foundationPileClub.value === 13 &&
            this.#foundationPileSpade.value === 13 &&
            this.#foundationPileHeart.value === 13 &&
            this.#foundationPileDiamond.value === 13
        );
    }

    newGame() {
        this.#deck.reset();
        this.#tableauPiles = [[], [], [], [], [], [], []];
        this.#foundationPileClub.reset();
        this.#foundationPileSpade.reset();
        this.#foundationPileHeart.reset();
        this.#foundationPileDiamond.reset();

        for (let i = 0; i < 7; i++) {
            for (let j = i; j < 7; j++) {
                const card = this.#deck.draw();
                if (j === i) {
                    card.flip();
                }
                this.#tableauPiles[j].push(card);
            }
        }
    }

    drawCard() {
        const card = this.#deck.draw();
        if (card === undefined) {return false;}
        card.flip();
        this.#deck.discardPile.push(card);
        return true;
    }

    shuffleDiscardPile() {
        if (this.#deck.drawPile.length !== 0) {return false;}

        this.#deck.shuffleInDiscardPile();
        return true;
    }

    playDiscardPileToFoundation() {
        const card = this.#deck.discardPile[this.#deck.discardPile.length - 1];
        if (card === undefined) {return false;}

        if (!this.#isValidMoveToAddCardToFoundation(card)) {return false;}

        this.#addCardToFoundation(card);
        this.#deck.discardPile.pop();
        return true;
    }

    playDiscardPileCardToTableau(targetTableauPileIndex) {
        const card = this.#deck.discardPile[this.#deck.discardPile.length - 1];
        if (card === undefined) {return false;}

        const targetTableauPile = this.#tableauPiles[targetTableauPileIndex];
        if (targetTableauPile === undefined) {return false;}

        if (!this.#isValidMoveToAddCardToTableau(card, targetTableauPile)) {return false;}

        this.#tableauPiles[targetTableauPileIndex].push(card);
        this.#deck.discardPile.pop();

        return true;
    }

    moveTableauCardToFoundation(tableauPileIndex) {
        const tableauPile = this.#tableauPiles[tableauPileIndex];
        if (tableauPile === undefined) {return false;}

        const card = tableauPile[tableauPile.length - 1];
        if (card === undefined) {return false;}

        if (!this.#isValidMoveToAddCardToFoundation(card)) {return false;}

        this.#addCardToFoundation(card);
        tableauPile.pop();

        return true;
    }

    moveTableauCardsToAnotherTableau(initialTableauIndex, cardIndex, targetTableauPileIndex) {
        const initialTableauPile = this.#tableauPiles[initialTableauIndex];
        const targetTableauPile = this.#tableauPiles[targetTableauPileIndex];
        if (initialTableauPile === undefined || targetTableauPile === undefined) {return false;}

        const card = initialTableauPile[cardIndex];
        if (card === undefined) {return false;}

        if (!card.isFaceUp) {return false;}

        if (!this.#isValidMoveToAddCardToTableau(card, targetTableauPile)) {return false;}

        const cardsToMove = initialTableauPile.splice(cardIndex);
        cardsToMove.forEach((card) => targetTableauPile.push(card));

        return true;
    }

    flipTopTableauCard(tableauPileIndex) {
        const tableauPile = this.#tableauPiles[tableauPileIndex];
        if (tableauPile === undefined) {return false;}
        const card = tableauPile[tableauPile.length - 1];
        if (card === undefined) {return false;}
        if (card.isFaceUp) {return false;}
        
        card.flip();
        return true;
    }

    #addCardToFoundation(card) {
        let foundationPile;
        switch(card.suit) {
            case CARD_SUIT.CLUB:
                foundationPile = this.#foundationPileClub;
                break;
            case CARD_SUIT.SPADE:
                foundationPile = this.#foundationPileSpade;
                break;
            case CARD_SUIT.HEART:
                foundationPile = this.#foundationPileHeart;
                break;
            case CARD_SUIT.DIAMOND:
                foundationPile = this.#foundationPileDiamond;
                break;
            default:
                exhaustiveGuard(card.suit);
        }
        foundationPile.addCard();
    }

    #isValidMoveToAddCardToFoundation(card) {
        let foundationPile;
        switch(card.suit) {
            case CARD_SUIT.CLUB:
                foundationPile = this.#foundationPileClub;
                break;
            case CARD_SUIT.SPADE:
                foundationPile = this.#foundationPileSpade;
                break;
            case CARD_SUIT.HEART:
                foundationPile = this.#foundationPileHeart;
                break;
            case CARD_SUIT.DIAMOND:
                foundationPile = this.#foundationPileDiamond;
                break;
            default:
                exhaustiveGuard(card.suit);
        }
        return card.value === foundationPile.value + 1;
    }

    #isValidMoveToAddCardToTableau(card, tableauPile) {
        if (tableauPile.length === 0) {return card.value === 13;}

        const lastTableauCard = tableauPile[tableauPile.length - 1];

        if (lastTableauCard.value === 1) {return false;}

        if (lastTableauCard.color === card.color) {return false;}

        if (lastTableauCard.value !== card.value + 1) {return false;}

        return true;
    }
}