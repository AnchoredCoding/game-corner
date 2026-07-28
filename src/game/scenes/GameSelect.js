import { Scene } from 'phaser';

export class GameSelect extends Scene {

    constructor() {
        super('GameSelect');
    }

    create() {
        this.cameras.main.fadeIn(500);

        this.add.image(512, 384, 'background').setScale(0.5);
        this.add.text(512, 150, 'Game Select', {
            fontFamily: 'Dan-Ball', fontSize: 54, color: '#228b22',
            stroke: '#000000', strokeThickness: 8,
            align: 'center'
        }).setOrigin(0.5);

        this.#drawButtons();

        this.input.once('pointerdown', () => {

            //this.scene.start('Game');

        });
    }

    #drawButtons() {
        // Solitaire Button
        const solitaireButton = this.add.rectangle(190, 235, 240, 80, 0xc0c0c0, 1.0).setOrigin(0).setStrokeStyle(2, 0x000000, 1);
        this.add.text(200, 255, 'Solitaire', {
            fontFamily: 'Dan-Ball', fontSize: 32, color: '#ff0000',
            stroke: '#000000', strokeThickness: 8,
            align: 'center'
        }).setOrigin(0);
        const solitaireButtonZone = this.add.zone(190, 235, 240, 80).setOrigin(0).setInteractive();
        solitaireButtonZone.on('pointerover', () => solitaireButton.fillColor = 0x878787);
        solitaireButtonZone.on('pointerout', () => solitaireButton.fillColor = 0xc0c0c0);
        solitaireButtonZone.on('pointerdown', () => {
            this.cameras.main.fadeOut(500, 0, 0, 0, (camera, progress) => {
                if (progress !== 1) {return;}
                this.scene.start('Game');
            });
        });

        // War Game Button
        const warButton = this.add.rectangle(594, 235, 240, 80, 0xc0c0c0, 1.0).setOrigin(0).setStrokeStyle(2, 0x000000, 1);
        this.add.text(674, 255, 'War', {
            fontFamily: 'Dan-Ball', fontSize: 32, color: '#ff0000',
            stroke: '#000000', strokeThickness: 8,
            align: 'center'
        }).setOrigin(0);
        const warButtonZone = this.add.zone(594, 235, 240, 80).setOrigin(0).setInteractive();
        warButtonZone.on('pointerover', () => warButton.fillColor = 0x878787);
        warButtonZone.on('pointerout', () => warButton.fillColor = 0xc0c0c0);
        warButtonZone.on('pointerdown', () => {
            this.cameras.main.fadeOut(500, 0, 0, 0, (camera, progress) => {
                if (progress !== 1) {return;}
                this.scene.start('WarGame');
            });
        });
    }
}