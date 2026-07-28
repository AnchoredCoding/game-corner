import { Scene } from 'phaser';
import { DEBUG } from '../lib/common';

export class MainMenu extends Scene
{
    constructor ()
    {
        super('MainMenu');
    }

    create ()
    {
        this.add.image(512, 384, 'background').setScale(0.5);

        this.add.image(512, 300, 'logo').setScale(2);

        this.add.text(512, 600, 'Click to Start', {
            fontFamily: 'Dan-Ball', fontSize: 38, color: '#ffffff',
            stroke: '#000000', strokeThickness: 8,
            align: 'center'
        }).setOrigin(0.5);

        if (DEBUG) {
            this.add.text(748, 96, 'DEBUG: ACTIVE', {
                fontFamily: 'Dan-Ball', fontSize:32, color: '#ff0000',
                stroke: '#000000', strokeThickness: 8,
                align: 'center'
            }).setOrigin(0.5);
        }

        this.input.once('pointerdown', () => {
            this.cameras.main.fadeOut(500, 0, 0, 0, (camera, progress) => {
                if (progress !== 1) {return;}
                this.scene.start('GameSelect');
            });
        });
    }
}
