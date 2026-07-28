import { Scene } from 'phaser';
import {CARD_HEIGHT, CARD_WIDTH, DEBUG, SCALE, CARD_BACK_FRAME, SUIT_FRAMES } from '../lib/common.js'
import { Solitaire } from '../lib/solitaire.js';

/*/ the frame of the card spritesheet that represents the back of a card
const CARD_BACK_FRAME = 52;
// the starting frame of the card suit in the card spritesheet that represents the various cards
const SUIT_FRAMES = {
    HEART: 26,
    DIAMOND: 13,
    SPADE: 39,
    CLUB: 0,
};*/
// the x & y positions of were the foundation piles will be placed in our game area
const FOUNDATION_PILE_X_POSITIONS = [500, 630, 760, 890];
const FOUNDATION_PILE_Y_POSITION = 11;
// the x & y position of were the discard pile will be placed in our game area
const DISCARD_PILE_X_POSITION = 150;
const DISCARD_PILE_Y_POSITION = 11;
// the x & y position of were the draw pile will be placed in our game area
const DRAW_PILE_X_POSITION = 8;
const DRAW_PILE_Y_POSITION = 11;
// the x & y position of were the tableau pile will be placed in our game area
const TABLEAU_PILE_X_POSITION = 60;
const TABLEAU_PILE_Y_POSITION = 200;
// the different type of drop zones, or areas players can drop cards in the game
const ZONE_TYPE = {
    FOUNDATION: 'FOUNDATION',
    TABLEAU: 'TABLEAU'
}

export class SolitaireGame extends Scene
{
    // keeps track of the card game objects in our draw pile (will have 3 game objects)
    #drawPileCards;
    // keeps track of the card game objects in our discard pile (will have 2 game objects)
    #discardPileCards;
    // keeps track of the card game objects in each of the foundation piles (4 game objects)
    #foundationPileCards;
    // keeps track of the card game object containers for each tableau pile (7 game objects)
    #tableauContainers;
    // contains the core Solitaire game logic and has the actual game state
    #solitaire;
    
    constructor ()
    {
        super('Game');
    }

    create ()
    {
        this.cameras.main.fadeIn(500);
        // create solitaire game instance
        this.#solitaire = new Solitaire();
        this.#solitaire.newGame();

        // setup objects based on solitaire game state
        this.#createDrawPile();
        this.#createDiscardPile();
        this.#createFoundationPiles();
        this.#createTableauPiles();

        // setup drop zones for interactions and events for drag
        this.#createDragEvents();
        this.#createDropZones();
        
        this.add.image(512, 384, 'tableTop').setScale(0.25).setDepth(-2);
        //this.cameras.main.setBackgroundColor(0x00ff00);  
    }

    update () {
        if (this.#solitaire.wonGame) {
            this.scene.start('GameOver');
        }
    }

    #createDrawPile() {
        // create outline for pile
        this.#drawCardLocationBox(DRAW_PILE_X_POSITION, DRAW_PILE_Y_POSITION);

        // create initial draw pile game object cards
        this.#drawPileCards = [];
        for (let i = 0; i < 3; i++) {
            this.#drawPileCards.push(this.#createCard(DRAW_PILE_X_POSITION + i * 5, DRAW_PILE_Y_POSITION, false));
        }

        //create zone to listen for click events, which triggers the drawing card logic
        const drawZone = this.add.zone(DRAW_PILE_X_POSITION - 5, DRAW_PILE_Y_POSITION - 5, CARD_WIDTH * SCALE + 20, CARD_HEIGHT * SCALE + 12).setOrigin(0).setInteractive();
        drawZone.on('pointerdown', () => {
            //if no cards in either pile, we don't need to do anything in the ui
            if (this.#solitaire.drawPile.length === 0 && this.#solitaire.discardPile.length === 0) {return;}
            // if no cards in the draw pile, we need to shuffle in discard pile
            if (this.#solitaire.drawPile.length === 0) {
                this.#solitaire.shuffleDiscardPile();
                this.#discardPileCards.forEach((card) => card.setVisible(false));
                this.#showCardsInDrawPile();
                return;
            }
            // reaching here means we have cards in the draw pile, so we need to draw a card
            this.#solitaire.drawCard();
            // update the shown cards in the draw pile to be based on number of cards in pile
            this.#showCardsInDrawPile();
            //update the bottom card in the discard pile to reflect the top card
            this.#discardPileCards[0].setFrame(this.#discardPileCards[1].frame).setVisible(this.#discardPileCards[1].visible);
            // update the top card in the discard pile to reflect the card we drew
            const card = this.#solitaire.discardPile[this.#solitaire.discardPile.length - 1];
            this.#discardPileCards[1].setFrame(this.#getCardFrame(card)).setVisible(true);
        });
        // if debug is enabled it will show the drop zone
        if (DEBUG) {
            this.add.rectangle(drawZone.x, drawZone.apply, drawZone.width, drawZone.height, 0xff0000, 0.5).setOrigin(0);
        }
    }

    #drawCardLocationBox(x, y) {
        this.add.rectangle(x, y, CARD_WIDTH * SCALE, CARD_HEIGHT * SCALE).setOrigin(0).setStrokeStyle(4, 0xffffff, 0.5);
    }

    #createCard(x, y, draggable, cardIndex = undefined, pileIndex = undefined) {
        return this.add.image(x, y, 'cards', CARD_BACK_FRAME).setOrigin(0).setScale(SCALE).setInteractive({draggable: draggable}).setData({x, y, cardIndex, pileIndex});
    }

    #createDiscardPile() {
        // create outline for pile
        this.#drawCardLocationBox(DISCARD_PILE_X_POSITION, DISCARD_PILE_Y_POSITION);
        /* create initial discard pile game object cards, we will only need two game objects, which will represent the two most recently draw cards
         at the start of the game, these will not be visible until the players draws a new card */
        this.#discardPileCards = [];
        const bottomCard = this.#createCard(DISCARD_PILE_X_POSITION, DISCARD_PILE_Y_POSITION, true).setVisible(false);
        const topCard = this.#createCard(DISCARD_PILE_X_POSITION, DISCARD_PILE_Y_POSITION, true).setVisible(false);
        this.#discardPileCards.push(bottomCard, topCard);
    }

    #createFoundationPiles() {
        this.#foundationPileCards = [];
        // create outline for each foundation pile
        FOUNDATION_PILE_X_POSITIONS.forEach((x) => {
            this.#drawCardLocationBox(x, FOUNDATION_PILE_Y_POSITION);
            /* create phaser game object for each pile, these will not be visible at game start
            but once we add the ace to the pile, we will make this card visible */
            const card = this.#createCard(x, FOUNDATION_PILE_Y_POSITION, false).setVisible(false);
            this.#foundationPileCards.push(card);
        });
    }

    #createTableauPiles() {
        this.#tableauContainers = [];

        this.#solitaire.tableauPiles.forEach((pile, pileIndex) => {
            const x = TABLEAU_PILE_X_POSITION + pileIndex * 130;
            const tableauContainer = this.add.container(x, TABLEAU_PILE_Y_POSITION, []);
            this.#tableauContainers.push(tableauContainer);

            pile.forEach((card, cardIndex) => {
                const cardGameObject = this.#createCard(0, cardIndex * 30, false, cardIndex, pileIndex);
                tableauContainer.add(cardGameObject);
                if (card.isFaceUp) {
                    this.input.setDraggable(cardGameObject);
                    cardGameObject.setFrame(this.#getCardFrame(card));
                }
            });
        });
    }

    #createDragEvents() {
        this.#createDragStartEventListener();
        this.#createDragEventListener();
        this.#createDragEndEventListener();
        this.#createDropEventListener();
    }

    #createDragStartEventListener() {
        /* listen for the drag start event on a game object, this will be used to store the original position of the game
        object, that way we can put the object back in the original position if an invalid move is made */
        this.input.on('dragstart', (pointer, gameObject) => {
            // store objects position
            gameObject.setData({x: gameObject.x, y: gameObject.y});
            // update depth on container or image game object, so when we drag the card it is visible above all other game objects
            const tableauPileIndex = gameObject.getData('pileIndex');
            if (tableauPileIndex !== undefined) {
                this.#tableauContainers[tableauPileIndex].setDepth(2);
            } else {
                gameObject.setDepth(2);
            }
            // update card objects alpha so we know which card is actively being dragged
            gameObject.setAlpha(0.8);
        });
    }

    #createDragEventListener() {
        /* listen for the drag event on a game object, this will be use to move game objects along the mouse path
        as we click and drag an object in our scene */
        this.input.on('drag', (pointer, gameObject, dragX, dragY) => {
            gameObject.setPosition(dragX, dragY);
            gameObject.setDepth(0);
            // if card is part of the tableau, we need to move all cards that are stacked on top of this card
            const tableauPileIndex = gameObject.getData('pileIndex');
            const cardIndex = gameObject.getData('cardIndex');
            if (tableauPileIndex !== undefined) {
                const numberOfCardsToMove = this.#getNumberOfCardsToMoveAsPartOfStack(tableauPileIndex, cardIndex);
                for (let i = 1; i <= numberOfCardsToMove; i++) {
                    this.#tableauContainers[tableauPileIndex].getAt(cardIndex + i).setPosition(dragX, dragY + 30 * i);
                }
            }
        });
    }

    #createDragEndEventListener() {
        /* listen for the drag end event on a game object, this will be used to check where the game object was placed
        in our scene, and depending on where the object was placed we will check if that is a valid move in our game
        otherwise, we will reset the objects position back to where the object was originally located */
        this.input.on('dragend', (pointer, gameObject) => {
            // reset the depth on the container or image game object
            const tableauPileIndex = gameObject.getData('pileIndex');
            if (tableauPileIndex !== undefined) {
                this.#tableauContainers[tableauPileIndex].setDepth(0);
            } else {
                gameObject.setDepth(0);
            }
            // if game object is still active, we need to update that game objects data to match where the card was placed
            if (gameObject.active) {
                gameObject.setPosition(gameObject.getData('x'), gameObject.getData('y'));
                // reset card game objects alpha since we are done moving the object
                gameObject.setAlpha(1);
                // if card is part of the tableau, we need to move all cards that are stacked on top of this cardback to the original location as well
                const cardIndex = gameObject.getData('cardIndex');
                if (tableauPileIndex !== undefined) {
                    const numberOfCardsToMove = this.#getNumberOfCardsToMoveAsPartOfStack(tableauPileIndex, cardIndex);
                    for (let i = 1; i <= numberOfCardsToMove; i++) {
                        const cardToMove = this.#tableauContainers[tableauPileIndex].getAt(cardIndex + i);
                        cardToMove.setPosition(cardToMove.getData('x'), cardToMove.getData('y'));
                    }
                }
            }
        });
    }

    /* Determines the number of cards that should also be moved with the current card game object that is being
    dragged. Example, in a pile I have the cards 5 -> 4 -> 3, and I want to move the whole stack, whe I drag the 5
    card, cards 4 and 3 should also move. If I drag the 4 card, we should not move card 5, but card 3 should be
    moved with card 4 */
    #getNumberOfCardsToMoveAsPartOfStack(tableauPileIndex, cardIndex) {
        if (tableauPileIndex !== undefined) {
            const lastCardIndex = this.#tableauContainers[tableauPileIndex].length - 1;
            return lastCardIndex - cardIndex;
        }
        return 0;
    }

    #createDropZones() {
        /* create drop zone for foundation piles, in the game we will have 1 drop zone and then automatically place the card in the pile it belongs
        for each drop zone, we add custom data so when the 'drag' event listener is invoked, we can run specific logic to that zone type */
        let zone = this.add.zone(490, 5, 530, 180).setOrigin(0).setRectangleDropZone(530, 180).setData({
            zoneType: ZONE_TYPE.FOUNDATION
        });
        if (DEBUG) {
            this.add.rectangle(zone.x, zone.y, zone.width, zone.height, 0xff0000, 0.2).setOrigin(0);
        }
        // drop zone for each tableau pile in the game (the 7 main piles)
        for (let i = 0; i < 7; i++) {
            zone = this.add
                .zone(60 + i * 130, 200, 120, 585)
                .setOrigin(0)
                .setRectangleDropZone(120, 585)
                .setData({
                    zoneType: ZONE_TYPE.TABLEAU,
                    tableauIndex: i
                })
                .setDepth(-1);
            if (DEBUG) {
                this.add.rectangle(zone.x, zone.y, zone.width, zone.height, 0xff0000, 0.5).setOrigin(0);
            }
        }
    }

    #createDropEventListener() {
        /* listen for drop events on a game object, this will be used for knowing which card pile a player is trying
        to add a card game object to which will trigger validation logic to check if a valid move was made */
        this.input.on('drop', (pointer, gameObject, dropZone) => {
            const zoneType = dropZone.getData('zoneType');
            if (zoneType === ZONE_TYPE.FOUNDATION) {
                this.#handleMoveCardToFoundation(gameObject);
                return;
            }
            const tableauIndex = dropZone.getData('tableauIndex');
            this.#handleMoveCardToTableau(gameObject, tableauIndex);
        });
    }

    #handleMoveCardToFoundation(gameObject) {
        let isValidMove = false;
        let isCardFromDiscardPile = false;
        // check if card is from discard pile or tableau pile based on the pileIndex in the data manager
        const tableauPileIndex = gameObject.getData('pileIndex');
        if (tableauPileIndex === undefined) {
            isValidMove = this.#solitaire.playDiscardPileToFoundation();
            isCardFromDiscardPile = true;
        } else {
            isValidMove = this.#solitaire.moveTableauCardToFoundation(tableauPileIndex);
        }
        /* if this is not a valid move, we don't need to update anything on the card since the 'dragend event handler
        will move the card back to the original location */
        if (!isValidMove) {return;}
        // update discard pile cards or flilp over talbeau cards if needed
        if (isCardFromDiscardPile) {
            this.#updateCardGameObjectsInDiscardPile();
        } else {
            this.#handleRevealingNewTableauCards(tableauPileIndex);
        }
        // only destroy card from tableau, since we need to reuse the card from the discard pile
        if (!isCardFromDiscardPile) {
            gameObject.destroy();
        }
        // update our phaser game objects
        this.#updateFoundationPiles();
    }

    #handleMoveCardToTableau(gameObject, targetTableauPileIndex) {
        let isValidMove = false;
        let isCardFromDiscardPile = false;
        // store reference to the original size of the tableau pile so we know where to place game object
        const originalTargetPileSize = this.#tableauContainers[targetTableauPileIndex].length;
        // check if card is from discard pile or tableau pile based on the pileIndex in the data manager
        const tableauPileIndex = gameObject.getData('pileIndex');
        const tableauCardIndex = gameObject.getData('cardIndex');
        if (tableauPileIndex === undefined) {
            isValidMove = this.#solitaire.playDiscardPileCardToTableau(targetTableauPileIndex);
            isCardFromDiscardPile = true;
        } else {
            isValidMove = this.#solitaire.moveTableauCardsToAnotherTableau(tableauPileIndex, tableauCardIndex, targetTableauPileIndex);
        }
        /* if this is not a valid move, we don't need to update anything on the card since the 'dragend event handler
        will move the card(s) back to the original location */
        if (!isValidMove) {return;}
        // add single discard pile card to tableau as a new game object
        if (isCardFromDiscardPile) {
            const card = this.#createCard(0, originalTargetPileSize * 30, true, originalTargetPileSize, targetTableauPileIndex);
            card.setFrame(gameObject.frame);
            this.#tableauContainers[targetTableauPileIndex].add(card);
            // update the remaining cards in discard pile
            this.#updateCardGameObjectsInDiscardPile();
            return;
        }

        /* for each card in the current stack that is being moved, we need to remove the card from
        the existing container and add to the target tableau container */
        const numberOfCardsToMove = this.#getNumberOfCardsToMoveAsPartOfStack(tableauPileIndex, tableauCardIndex);
        for (let i = 0; i <= numberOfCardsToMove; i++) {
            const cardGameObject = this.#tableauContainers[tableauPileIndex].getAt(tableauCardIndex);
            this.#tableauContainers[tableauPileIndex].removeAt(tableauCardIndex);
            this.#tableauContainers[targetTableauPileIndex].add(cardGameObject);
            // update phaser game object data to match the new values for tableau and card index
            const cardIndex = originalTargetPileSize + i;
            cardGameObject.setData({
                x: 0,
                y: cardIndex * 30,
                cardIndex,
                pileIndex: targetTableauPileIndex
            });
        }
        // update depth on container tto be the original value
        this.#tableauContainers[tableauPileIndex].setDepth(0);
        // get the cards tableau pile and check to see if the new card at the bottom of the stack should be flipped over
        this.#handleRevealingNewTableauCards(tableauPileIndex);
    }

    /* updates the top and bottom cards in the discard pile to reflect the state from
     the Solitaire game instance */
    #updateCardGameObjectsInDiscardPile() {
        // update the top card in the discard pile to reflect the card below it
        this.#discardPileCards[1].setFrame(this.#discardPileCards[0].frame).setVisible(this.#discardPileCards[0].visible);
        // update the bottom card in the discard pileto have the correct value based on the solitaire game state
        const discardPileCard = this.#solitaire.discardPile[this.#solitaire.discardPile.length - 2];
        if (discardPileCard === undefined) {
            this.#discardPileCards[0].setVisible(false);
        } else {
            this.#discardPileCards[0].setVisible(true).setFrame(this.#getCardFrame(discardPileCard));
        }
    }

    /* checks the tableau pile that the played card came from to see if we now 
     need to flip the next card in the stack */
    #handleRevealingNewTableauCards(tableauPileIndex) {
        // update tableau container depth
        this.#tableauContainers[tableauPileIndex].setDepth(0);
        // check to see if the tableau pile card at the bottom of the stack needs to be flipped over
        const flipTableauCard = this.#solitaire.flipTopTableauCard(tableauPileIndex);
        if (flipTableauCard) {
            const tableauPile = this.#solitaire.tableauPiles[tableauPileIndex];
            const tableauCard = tableauPile[tableauPile.length - 1];
            const cardGameObject = this.#tableauContainers[tableauPileIndex].getAt(tableauPile.length - 1);
            cardGameObject.setFrame(this.#getCardFrame(tableauCard));
            this.input.setDraggable(cardGameObject);
        }
    }

    /* updates each card in the foundation piles to have the latest card frame after a card is
    dropped in the foundation zone. will make the card visible if and Ace is played */
    #updateFoundationPiles() {
        this.#solitaire.foundationPiles.forEach((pile, pileIndex) => {
            if (pile.value === 0) {return;}

            this.#foundationPileCards[pileIndex].setVisible(true).setFrame(this.#getCardFrame(pile));
        });
    }

    #showCardsInDrawPile() {
        const numberOfCardsToShow = Math.min(this.#solitaire.drawPile.length, 3);
        this.#drawPileCards.forEach((card, cardIndex) => {
            const showCard = cardIndex < numberOfCardsToShow;
            card.setVisible(showCard);
        });
    }

    #getCardFrame(data) {
        return SUIT_FRAMES[data.suit] + data.value - 1;
    }
}
