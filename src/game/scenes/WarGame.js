import { Scene } from "phaser";
import { CARD_HEIGHT, CARD_WIDTH, DEBUG, SCALE, SUIT_FRAMES, CARD_BACK_FRAME } from "../lib/common";
import { War } from "../lib/war";

const ARMY_PILE_X_POSITION = 512;
const ARMY_PILE_Y_POSITION_1 = 672;
const ARMY_PILE_Y_POSITION_2 = 96;

const BATTLEFIELD_PILE_X_POSITION = 512;
const BATTLEFIELD_PILE_Y_POSITION_1 = 472;
const BATTLEFIELD_PILE_Y_POSITION_2 = 296;

const CAPTURE_PILE_X_POSITION_1 = 296;
const CAPTURE_PILE_Y_POSITION_1 = 672;
const CAPTURE_PILE_X_POSITION_2 = 748;
const CAPTURE_PILE_Y_POSITION_2 = 96;

const RESERVE_PILE_X_POSITION_1 = 133;
const RESERVE_PILE_Y_POSITION_1 = 672;
const RESERVE_PILE_X_POSITION_2 = 911;
const RESERVE_PILE_Y_POSITION_2 = 96;

const TIE_PILE_X_POSITION_1 = 296;
const TIE_PILE_X_POSITION_2 = 748;
const TIE_PILE_Y_POSITION_1 = 472;
const TIE_PILE_Y_POSITION_2 = 296;

var playerTextBoxes = []; // Holds status text boxes for each player
var tiePileCounts = [0, 0]; // Holds size of tie piles for each player
var tiePileFlag = false; // Flag determining whether there are objects in the tie piles
var reserveCounts = [0, 0]; // Holds size of reserve piles for each player
var reserveFlags = [false, false]; // Flags determining whether the reserve piles are empty
var winIndex;

export class WarGame extends Scene {
    // Private variables
    #armyPiles;
    #battlefieldPiles;
    #tiePiles;
    #capturePiles;
    #reservePiles;
    #war;

    constructor() {super('WarGame');}

    create() {
        this.cameras.main.fadeIn(500);

        this.#war = new War();

        this.#createArmyPiles(); // Each Player's Army (2 objects)
        this.#createBattlefieldPiles(); // Where cards in play show up for results (2 objects)
        this.#createTiePiles(); // When player's tie, the dueling cards, along with three more (facedown), get placed into the tie piles (2 objects holding up to 26 card objects)
        this.#createCapturePiles(); // Each player's captured cards (2 objects holding up to two card objects)
        this.#createReservePiles(); // Each player's reserved captures, only need to show last cards (2 objects holding up to 52 card objects)

        // Background Image
        this.add.image(512, 384, 'tableTop').setScale(0.25).setDepth(-2);

        // Set up player text boxes
        playerTextBoxes.push(this.add.text(CAPTURE_PILE_X_POSITION_2 + 30, ARMY_PILE_Y_POSITION_1, 'Player 1\nReady!', {
                fontFamily: 'Dan-Ball', fontSize: 38, color: '#ffffff',
                stroke: '#000000', strokeThickness: 8,
                align: 'center'
            }).setOrigin(0.5),
            this.add.text(CAPTURE_PILE_X_POSITION_1 - 30, ARMY_PILE_Y_POSITION_2, 'Player 2\nReady!', {
                fontFamily: 'Dan-Ball', fontSize: 38, color: '#ffffff',
                stroke: '#000000', strokeThickness: 8,
                align: 'center'
            }).setOrigin(0.5)
        );
    }

    #createArmyPiles() {
        this.#drawCardLocationBox(ARMY_PILE_X_POSITION, ARMY_PILE_Y_POSITION_2);
        this.#drawCardLocationBox(ARMY_PILE_X_POSITION, ARMY_PILE_Y_POSITION_1);

        this.#armyPiles = [];
        this.#war.armies.forEach((pile, playerIndex) => {
            // Create the army pile container
            const armyPile = this.add.container(ARMY_PILE_X_POSITION, ARMY_PILE_Y_POSITION_2 + playerIndex * 576, []);
            this.#armyPiles.push(armyPile);
            // Fill the pile with card game objects
            pile.forEach((card, cardIndex) => {
                if (playerIndex === 0) {
                    const cardGameObject = this.#createCard(0, cardIndex, cardIndex, playerIndex);
                    armyPile.add(cardGameObject);
                } 
                else {
                    const cardGameObject = this.#createCard(0, cardIndex * -1, cardIndex, playerIndex);
                    armyPile.add(cardGameObject);
                }
            });
        });
        // Reverse it because player 1 is supposed to be on the bottom (makes referencing easier)
        this.#armyPiles = this.#armyPiles.reverse();

        // Create zones for each deck for player control
        const armyZones = [
            this.add.zone(ARMY_PILE_X_POSITION, ARMY_PILE_Y_POSITION_1 - 10, CARD_WIDTH * SCALE + 20, CARD_HEIGHT * SCALE + 40).setOrigin(0.5).setInteractive().setData({player: 1}),
            this.add.zone(ARMY_PILE_X_POSITION, ARMY_PILE_Y_POSITION_2 + 10, CARD_WIDTH * SCALE + 20, CARD_HEIGHT * SCALE + 40).setOrigin(0.5).setInteractive().setData({player: 2})
        ];
        // Add listeners to the armyZones
        armyZones.forEach((zone) => {
            zone.on('pointerdown', () => {
                // For offline play, act upon both stacks when one is clicked
                if (!this.#war.emptyBattlefield()) {
                    // If the battlefield is full, clear the cards to the capture/tie piles they belong in based on last rounds results
                    if (winIndex === 2) {
                        // If there was a tie
                        tiePileFlag = true;
                        // Move the battlefield cards to the respective tie piles alongside up to 3 cards from the respective army piles
                        this.#setUpTie();
                    } else {
                        // If there wasn't a tie, capture cards in play for the winner
                        // If the winner already has cards in their capturePile, move them to the reservePile
                        if (this.#war.captures[winIndex].length > 0) {this.#moveCaptureToReserve(winIndex);}
                        // If there was a tie, move all of the tiePile cards of each player to the winners reserve
                        if (tiePileFlag) {
                            tiePileFlag = false;
                            this.#moveTieToReserve(winIndex);
                        }
                        // Now move the battlefield cards to the winner's capture pile
                        this.#moveSoldierToCapture(winIndex);
                    }
                    // Update text boxes
                    playerTextBoxes.forEach((textBox, playerIndex) => textBox.setText('Player ' + (playerIndex + 1) + '\nReady!'));
                } else {
                    // If the battlefield is empty, check if each player is ready for combat
                    var readyToBattle = true;
                    this.#armyPiles.forEach((army, playerIndex) => {
                        if (this.#war.armies[playerIndex].length === 0 && this.#war.captures[playerIndex].length === 0) {
                            // If a players army and capture piles are empty, they lost and can't battle anymore
                            readyToBattle = false;
                            playerTextBoxes[playerIndex].setText('Out of\nsoldiers\nto deploy');
                        }
                        else if (this.#war.armies[playerIndex].length === 0) {
                            // If just the army pile is empty 
                            // shuffle the contents of the capture/reserve pile into the army pile to refill
                            this.#war.reDeploy(playerIndex);
                            this.#capturePiles[playerIndex].forEach((card) => card.setVisible(false));
                            this.#showCardsInArmyPile(playerIndex);
                            readyToBattle = false;
                            playerTextBoxes[playerIndex].setText('Player ' + (playerIndex + 1) + '\nRedeploying!');
                            // Mark the reserve pile as empty
                            this.#reservePiles[playerIndex].forEach((card) => card.setVisible(false));
                            reserveCounts[playerIndex] = 0;
                        }
                    });
                    // Only progress if readyToBattle is true
                    if (readyToBattle) {
                        // Start the battle
                        // Draw a card from each army pile and play it to the respective battlefield spots
                        this.#armyPiles.forEach((army, playerIndex) => {
                            this.#war.deploySoldier(playerIndex);
                            this.#showCardsInArmyPile(playerIndex);
                            const card = this.#war.battlefield[playerIndex];
                            this.#battlefieldPiles[playerIndex].setFrame(this.#getCardFrame(card)).setVisible(true);
                        });
                        // Now evaluate which player won, 2 means tie
                        winIndex = this.#war.whoWon();
                        if (winIndex === 2) {playerTextBoxes.forEach((textBox) => textBox.setText('Tied'));}
                        else {
                            playerTextBoxes.forEach((textBox, textBoxIndex) => {
                                if (textBoxIndex === winIndex) {textBox.setText('Winner!');}
                                else {textBox.setText('Loser!');}
                            });
                        }
                    }
                }
            });
        });

        if (DEBUG) {
            armyZones.forEach((zone) => {this.add.rectangle(zone.x, zone.y, zone.width, zone.height, 0xff0000, 0.5).setOrigin(0.5);});
        }
    }

    #createBattlefieldPiles() {
        this.#drawCardLocationBox(BATTLEFIELD_PILE_X_POSITION, BATTLEFIELD_PILE_Y_POSITION_2);
        this.#drawCardLocationBox(BATTLEFIELD_PILE_X_POSITION, BATTLEFIELD_PILE_Y_POSITION_1);

        this.#battlefieldPiles = [];
        const soldier1 = this.#createCard(BATTLEFIELD_PILE_X_POSITION, BATTLEFIELD_PILE_Y_POSITION_1).setVisible(false);
        const soldier2 = this.#createCard(BATTLEFIELD_PILE_X_POSITION, BATTLEFIELD_PILE_Y_POSITION_2).setVisible(false);
        this.#battlefieldPiles.push(soldier1, soldier2);
    }

    #createTiePiles() {
        this.#drawCardLocationBox(TIE_PILE_X_POSITION_1, TIE_PILE_Y_POSITION_1);
        this.#drawCardLocationBox(TIE_PILE_X_POSITION_2, TIE_PILE_Y_POSITION_2);

        this.#tiePiles = [];
        const tiePile1 = [];
        const tiePile2 = [];
        for (let i = 0; i < 26; i++) {
            tiePile1.push(this.#createCard(TIE_PILE_X_POSITION_1, TIE_PILE_Y_POSITION_1 - i).setVisible(false));
            tiePile2.push(this.#createCard(TIE_PILE_X_POSITION_2, TIE_PILE_Y_POSITION_2 + i).setVisible(false));
        }
        this.#tiePiles.push(tiePile1, tiePile2);
    }

    #createCapturePiles() {
        this.#drawCardLocationBox(CAPTURE_PILE_X_POSITION_1, CAPTURE_PILE_Y_POSITION_1);
        this.#drawCardLocationBox(CAPTURE_PILE_X_POSITION_2, CAPTURE_PILE_Y_POSITION_2);

        this.#capturePiles = [];
        const capturePile1 = [
            this.#createCard(CAPTURE_PILE_X_POSITION_1, CAPTURE_PILE_Y_POSITION_1).setVisible(false),
            this.#createCard(CAPTURE_PILE_X_POSITION_1 + 30, CAPTURE_PILE_Y_POSITION_1).setVisible(false)
        ];
        const capturePile2 = [
            this.#createCard(CAPTURE_PILE_X_POSITION_2, CAPTURE_PILE_Y_POSITION_2).setVisible(false),
            this.#createCard(CAPTURE_PILE_X_POSITION_2 - 30, CAPTURE_PILE_Y_POSITION_2).setVisible(false)
        ];
        this.#capturePiles.push(capturePile1, capturePile2);
    }

    #createReservePiles() {
        this.#drawCardLocationBox(RESERVE_PILE_X_POSITION_1, RESERVE_PILE_Y_POSITION_1);
        this.#drawCardLocationBox(RESERVE_PILE_X_POSITION_2, RESERVE_PILE_Y_POSITION_2);

        this.#reservePiles = [];
        const reservePile1 = [];
        const reservePile2 = [];
        for (let i = 0; i < 52; i++) {
            reservePile1.push(this.#createCard(RESERVE_PILE_X_POSITION_1, RESERVE_PILE_Y_POSITION_1 - i).setVisible(false));
            reservePile2.push(this.#createCard(RESERVE_PILE_X_POSITION_2, RESERVE_PILE_Y_POSITION_2 + i).setVisible(false));
        }
        this.#reservePiles.push(reservePile1, reservePile2);
    }

    #showCardsInArmyPile(playerNum) {
        const numberOfCardsToShow = this.#war.armies[playerNum].length;
        const armyPile = this.#armyPiles[playerNum].list;
        armyPile.forEach((card, cardIndex) => {
            const showCard = cardIndex < numberOfCardsToShow;
            card.setVisible(showCard);
        });
    }

    #setUpTie() {
        const cardsAdded = this.#war.drawBattle() + 1;
        this.#battlefieldPiles.forEach((pile, playerIndex) => {
            pile.setVisible(false);
            this.#showCardsInArmyPile(playerIndex);
            for (let i = 0; i < cardsAdded; i++) {
                this.#tiePiles[playerIndex][tiePileCounts[playerIndex] + i].setVisible(true);
            }
            tiePileCounts[playerIndex] += cardsAdded;
        });
    }

    #moveCaptureToReserve(playerNum) {
        if (this.#capturePiles[playerNum][0].visible && this.#capturePiles[playerNum][1].visible) {
            // If both card objects were in use
            this.#reservePiles[playerNum][reserveCounts[playerNum]].setVisible(true);
            this.#reservePiles[playerNum][reserveCounts[playerNum] + 1].setVisible(true);
            reserveCounts[playerNum] += 2;
        } else {
            // Only one card object was in use
            this.#reservePiles[playerNum][reserveCounts[playerNum]].setVisible(true);
            reserveCounts[playerNum] += 1;
        }
    }

    #moveTieToReserve(playerNum) {
        const totalTieCards = this.#war.exBattlefield[0].length + this.#war.exBattlefield[1].length;
        this.#war.captureTie(playerNum);
        for (let i = 0; i < totalTieCards; i++) {
            this.#reservePiles[playerNum][reserveCounts[playerNum] + i].setVisible(true);
        }
        this.#tiePiles.forEach((pile) => pile.forEach((card) => card.setVisible(false)));
        tiePileCounts[0] = 0;
        tiePileCounts[1] = 0;
    }

    #moveSoldierToCapture(winnerIndex) {
        this.#war.captureSoldiers(winnerIndex);
        this.#battlefieldPiles.forEach((pile, playerIndex) => {
            pile.setVisible(false);
            const card = this.#war.captures[winnerIndex][this.#war.captures[winnerIndex].length - 1 - playerIndex];
            this.#capturePiles[winnerIndex][playerIndex].setFrame(this.#getCardFrame(card)).setVisible(true);
        });
    }

    #drawCardLocationBox(x, y) {
        this.add.rectangle(x, y, CARD_WIDTH * SCALE, CARD_HEIGHT * SCALE).setOrigin(0.5).setStrokeStyle(4, 0xffffff, 0.5);
    }

    #createCard(x, y, cardIndex, playerIndex) {
        return this.add.image(x, y, 'cards', CARD_BACK_FRAME).setOrigin(0.5).setScale(SCALE).setInteractive().setData({x, y, cardIndex, playerIndex});
    }

    #getCardFrame(data) {return SUIT_FRAMES[data.suit] + data.value - 1;}
}