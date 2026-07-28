import { Scene } from 'phaser';

export class Boot extends Scene
{
    constructor ()
    {
        super('Boot');
    }

    preload ()
    {
        //  The Boot Scene is typically used to load in any assets you require for your Preloader, such as a game logo or background.
        //  The smaller the file size of the assets, the better, as the Boot Scene itself has no preloader.
        this.load.font('KiwiSoda', 'assets/Fonts/KiwiSoda.ttf', 'truetype');
        this.load.font('Dan-Ball', 'assets/Fonts/dan-ball.otf', 'opentype');
        this.load.image('background', 'assets/cardTableBackground.jpg');
        this.load.image('tableTop', 'assets/58469.jpg');
    }

    create ()
    {
        this.scene.start('Preloader');
    }
}
