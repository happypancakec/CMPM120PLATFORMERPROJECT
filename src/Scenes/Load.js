class Load extends Phaser.Scene {
    constructor() {
        super("loadScene");
    }

    preload() {
        this.load.setPath("./assets/");

        this.load.image("monochrome_tiles", "monochrome_tilemap_packed.png");
        this.load.tilemapTiledJSON("weevil-map", "weevil-level-1.tmj");
        this.load.image("enemy_idle", "tile_0340.png");
        this.load.image("enemy_walk_1", "tile_0341.png");
        this.load.image("enemy_walk_2", "tile_0342.png");
        this.load.image("enemy_dead", "tile_0344.png");
        this.load.audio(
            "bgMusic",
            "2021-08-16_-_8_Bit_Adventure_-_www.FesliyanStudios.com.mp3"
        );
        this.load.audio(
            "crystalSound",
            "freesound_community-8-bit-powerup-6768 (1).mp3"
        );
        
        this.load.audio(
            "spikeSound",
            "freesound_community-8-bit-wrong-2-84407.mp3"
        );
        this.load.audio(
            "winSound",
            "freesound_community-win-sfx-38507.mp3"
        );

        // Player individual sprites
        this.load.image("player_idle", "tile_0301.png");
        this.load.image("player_fall", "tile_0302.png");
        this.load.image("player_run", "tile_0303.png");
        this.load.image("player_jump", "tile_0304.png");
        this.load.image("crystal_sprite", "tile_0002.png");

        // Door individual sprites
        this.load.image("door_closed", "tile_0056.png");
        this.load.image("door_mid", "tile_0058.png");
        this.load.image("door_open", "tile_0059.png");

        this.load.multiatlas("kenny-particles", "kenny-particles.json");
    }

    create() {
        this.anims.create({
            key: "doorOpenAnim",
            frames: [
                { key: "door_closed" },
                { key: "door_mid" },
                { key: "door_open" }
            ],
            frameRate: 4,
            repeat: 0
        });

        this.scene.start("weevilplatformerScene");
    }
}