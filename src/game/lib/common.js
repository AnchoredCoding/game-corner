// used for drawing out game objects for debugging our player input
export const DEBUG = false;

// the scale factor that will be applied to our card image game objects
export const SCALE = 3.2;

// size of card sprites
export const CARD_WIDTH = 37;
export const CARD_HEIGHT = 52;

// the frame of the card spritesheet that represents the back of a card
export const CARD_BACK_FRAME = 52;

// the starting frame of the card suit in the card spritesheet that represents the various cards
export const SUIT_FRAMES = {
    HEART: 26,
    DIAMOND: 13,
    SPADE: 39,
    CLUB: 0,
};

export const CARD_SUIT = {
    HEART: 'HEART',
    DIAMOND: 'DIAMOND',
    SPADE: 'SPADE',
    CLUB: 'CLUB'
};

export const CARD_SUIT_COLOR = {
    RED: 'RED',
    BLACK: 'BLACK'
};

export const CARD_SUIT_TO_COLOR = {
    [CARD_SUIT.HEART]: CARD_SUIT_COLOR.RED,
    [CARD_SUIT.DIAMOND]: CARD_SUIT_COLOR.RED,
    [CARD_SUIT.SPADE]: CARD_SUIT_COLOR.BLACK,
    [CARD_SUIT.CLUB]: CARD_SUIT_COLOR.BLACK
};