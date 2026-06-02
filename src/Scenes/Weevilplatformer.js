class Weevilplatformer extends Phaser.Scene {
    constructor() {
        super("weevilplatformerScene");
    }

    create() {
        this.ACCELERATION = 900;
        this.MAX_SPEED = 220;
        this.DRAG = 1200;
        this.JUMP_VELOCITY = -430;
        this.GRAVITY = 900;

        this.score = 0;
        this.gameOver = false;
        this.jumpsLeft = 2;
        this.totalCrystals = 5;
        this.collectedCrystals = 0;
        this.doorOpen = false;

        this.physics.world.gravity.y = this.GRAVITY;

        this.createTextures();
        this.createLevel();
        this.createPlayer();
        this.createCollectibles();
        this.createHazards();
        this.createGoal();
        this.createParticles();
        this.createUI();
        this.createCamera();
        this.createEnemies();

         // Background music
        this.bgMusic = this.sound.add("bgMusic", {
            volume: 0.4,
            loop: true
        });

        this.bgMusic.play();

        this.cursors = this.input.keyboard.createCursorKeys();

        this.keys = this.input.keyboard.addKeys({
            restart: Phaser.Input.Keyboard.KeyCodes.R,
            jump: Phaser.Input.Keyboard.KeyCodes.SPACE
        });

       
    }

    createEnemies() {
        this.enemyHits = 0;
        this.maxEnemyHits = 3;
    
        this.enemies = this.physics.add.group();
    
        let possibleEnemySpawns = [
            { x: 130, y: 120, startX: 90, endX: 180 },
            { x: 250, y: 120, startX: 210, endX: 310 },
            { x: 360, y: 150, startX: 320, endX: 430 },
            { x: 500, y: 130, startX: 460, endX: 570 },
            { x: 650, y: 150, startX: 600, endX: 720 },
            { x: 800, y: 130, startX: 760, endX: 900 }
        ];
    
        Phaser.Utils.Array.Shuffle(possibleEnemySpawns);
    
        for (let i = 0; i < 4; i++) {
            let spawn = possibleEnemySpawns[i];
    
            let enemy = this.enemies.create(spawn.x, spawn.y, "enemy_idle");
    
            enemy.setScale(1);
            enemy.setCollideWorldBounds(true);
            enemy.setVelocityX(Phaser.Math.Between(0, 1) === 0 ? -40 : 40);
    
            enemy.startX = spawn.startX;
            enemy.endX = spawn.endX;
            enemy.isDead = false;
            enemy.animsTimer = 0;
        }
    
        this.physics.add.collider(this.enemies, this.groundLayer);
        this.physics.add.collider(this.enemies, this.platformLayer);
    
        this.physics.add.overlap(
            this.player,
            this.enemies,
            this.touchEnemy,
            null,
            this
        );
    }

    touchEnemy(player, enemy) {
        if (enemy.isDead || this.gameOver) {
            return;
        }
    
        let playerIsStomping =
            player.body.velocity.y > 0 &&
            player.y < enemy.y - 5;
    
        if (playerIsStomping) {
            enemy.isDead = true;
            enemy.setVelocity(0, 0);
            enemy.setTexture("enemy_dead");
    
            player.setVelocityY(this.JUMP_VELOCITY * 0.6);
    
            this.time.delayedCall(400, () => {
                enemy.destroy();
            });
    
        } else {
            this.enemyHits++;
    
            player.setVelocityX(player.x < enemy.x ? -180 : 180);
            player.setVelocityY(-180);
    
            if (this.enemyHits >= this.maxEnemyHits) {
                if (this.bgMusic) {
                    this.bgMusic.stop();
                }
    
                this.gameOver = true;
    
                this.time.delayedCall(400, () => {
                    this.scene.restart();
                });
            }
        }
    }

    createTextures() {
        let g = this.add.graphics();

        g.fillStyle(0xffffff);
        g.fillTriangle(0, 32, 16, 0, 32, 32);
        g.generateTexture("spike", 32, 32);
        g.clear();

        g.fillStyle(0xffffff);
        g.fillRect(0, 0, 8, 8);
        g.generateTexture("dust", 8, 8);

        g.destroy();
    }

    createLevel() {
        this.cameras.main.setBackgroundColor("#000000");

        this.map = this.make.tilemap({ key: "weevil-map" });

        this.tileset = this.map.addTilesetImage(
            "monochrome_tilemap_packed",
            "monochrome_tiles"
        );

        this.backgroundLayer = this.map.createLayer("Background", this.tileset, 0, 0);
        this.groundLayer = this.map.createLayer("Ground", this.tileset, 0, 0);
        this.platformLayer = this.map.createLayer("Platforms", this.tileset, 0, 0);

        this.groundLayer.setCollisionByProperty({ collides: true });
        this.platformLayer.setCollisionByProperty({ collides: true });

        this.physics.world.setBounds(
            0,
            0,
            this.map.widthInPixels,
            this.map.heightInPixels
        );
    }

    createPlayer() {
        this.player = this.physics.add.sprite(80, 150, "player_idle");

        this.player.setCollideWorldBounds(true);
        this.player.setDragX(this.DRAG);
        this.player.setMaxVelocity(this.MAX_SPEED, 700);
        this.player.setScale(1);

        this.player.body.setSize(12, 16);
        this.player.body.setOffset(3, 2);

        this.physics.add.collider(this.player, this.groundLayer, () => {
            if (this.player.body.blocked.down) {
                this.jumpsLeft = 2;
            }
        });

        this.physics.add.collider(this.player, this.platformLayer, () => {
            if (this.player.body.blocked.down) {
                this.jumpsLeft = 2;
            }
        });
    }

    createCollectibles() {
        this.crystals = this.physics.add.group({
            allowGravity: false,
            immovable: true
        });
    
        let crystalPositions = [
            [90, 120],
            [150, 120],
            [230, 100],
            [330, 135],
            [430, 120]
        ];
    
        crystalPositions.forEach(pos => {
            let crystal = this.crystals.create(
                pos[0],
                pos[1],
                "crystal_sprite"
            );
    
            crystal.setScale(1);
            crystal.body.setAllowGravity(false);
        });
    
        this.physics.add.overlap(
            this.player,
            this.crystals,
            this.collectCrystal,
            null,
            this
        );
    }

    createHazards() {
        this.hazards = this.physics.add.staticGroup();

        let spikePositions = [
            [150, 315],
            [180, 315],
            [210, 315],
            [240, 315],
            [270, 315],
            [300, 315]
        ];

        spikePositions.forEach(pos => {
            this.hazards.create(pos[0], pos[1], "spike")
                .setOrigin(0, 0)
                .setScale(0.5)
                .refreshBody();
        });

        this.physics.add.overlap(
            this.player,
            this.hazards,
            this.hitHazard,
            null,
            this
        );
    }

    createGoal() {
        this.gate = this.physics.add.staticSprite(
            24 * 18,
            (11 * 18) - 6,
            "door_closed"
        );
    
        // Smaller scale so it fits platform nicely
        this.gate.setScale(1.2);
    
        // Put the bottom of the door on the platform
        this.gate.setOrigin(0.5, 1);
    
        // Render BEHIND the player
        this.gate.setDepth(1);
    
        // Player should render in front
        this.player.setDepth(10);
    
        this.gate.refreshBody();
    
        this.physics.add.overlap(
            this.player,
            this.gate,
            this.tryOpenDoor,
            null,
            this
        );
    }

    createParticles() {
        this.runParticles = this.add.particles(0, 0, "dust", {
            speed: { min: 20, max: 60 },
            lifespan: 250,
            scale: { start: 0.7, end: 0 },
            quantity: 1,
            frequency: 80,
            emitting: false
        });

        this.jumpParticles = this.add.particles(0, 0, "dust", {
            speed: { min: 80, max: 150 },
            angle: { min: 230, max: 310 },
            lifespan: 300,
            scale: { start: 1, end: 0 },
            quantity: 8,
            emitting: false
        });
    }

    createUI() {
        this.uiText = document.getElementById("description");

        this.uiText.style.position = "absolute";
        this.uiText.style.left = "20px";
        this.uiText.style.top = "20px";
        this.uiText.style.color = "white";
        this.uiText.style.fontFamily = "monospace";
        this.uiText.style.fontSize = "24px";
        this.uiText.style.backgroundColor = "black";
        this.uiText.style.padding = "6px";
        this.uiText.style.zIndex = "999";

        this.uiText.innerHTML = "Crystals: 0 / " + this.totalCrystals;

        this.endText = this.add.text(720, 420, "", {
            fontSize: "30px",
            fill: "#ffffff",
            align: "center",
            backgroundColor: "#000000"
        });

        this.endText.setOrigin(0.5);
        this.endText.setScrollFactor(0);
        this.endText.setDepth(1000);
    }

    createCamera() {
        this.cameras.main.setBounds(
            0,
            0,
            this.map.widthInPixels,
            this.map.heightInPixels
        );

        this.cameras.main.startFollow(this.player, true, 0.08, 0.08);
        this.cameras.main.setDeadzone(120, 80);
        this.cameras.main.setZoom(3);
    }

    update() {
        if (this.gameOver) {
            if (Phaser.Input.Keyboard.JustDown(this.keys.restart)) {
                this.scene.restart();
            }
            return;
        }

        this.enemies.children.iterate(enemy => {
            if (!enemy || enemy.isDead) {
                return;
            }
        
            if (enemy.x <= enemy.startX) {
                enemy.setVelocityX(40);
                enemy.setFlipX(false);
            } else if (enemy.x >= enemy.endX) {
                enemy.setVelocityX(-40);
                enemy.setFlipX(true);
            }
        
            if (Math.abs(enemy.body.velocity.x) > 0) {
                enemy.animsTimer = enemy.animsTimer || 0;
                enemy.animsTimer++;
        
                if (enemy.animsTimer % 20 < 10) {
                    enemy.setTexture("enemy_walk_1");
                } else {
                    enemy.setTexture("enemy_walk_2");
                }
            } else {
                enemy.setTexture("enemy_idle");
            }
        });

        let onGround = this.player.body.blocked.down;

        if (this.cursors.left.isDown) {
            this.player.setAccelerationX(-this.ACCELERATION);
            this.player.setFlipX(true);
        } else if (this.cursors.right.isDown) {
            this.player.setAccelerationX(this.ACCELERATION);
            this.player.setFlipX(false);
        } else {
            this.player.setAccelerationX(0);
        }

        if (
            Phaser.Input.Keyboard.JustDown(this.keys.jump) ||
            Phaser.Input.Keyboard.JustDown(this.cursors.up)
        ) {
            if (this.jumpsLeft > 0) {
                this.player.setVelocityY(this.JUMP_VELOCITY);
                this.jumpsLeft--;

                this.jumpParticles.setPosition(this.player.x, this.player.y + 12);
                this.jumpParticles.explode(8);
            }
        }

        this.updatePlayerSprite(onGround);

        if (onGround && Math.abs(this.player.body.velocity.x) > 30) {
            this.runParticles.setPosition(this.player.x, this.player.y + 12);
            this.runParticles.start();
        } else {
            this.runParticles.stop();
        }

        if (this.player.y > this.map.heightInPixels + 100) {
            this.hitHazard();
        }
    }

    updatePlayerSprite(onGround) {
        if (!onGround && this.player.body.velocity.y < 0) {
            this.player.setTexture("player_jump");
        } else if (!onGround && this.player.body.velocity.y >= 0) {
            this.player.setTexture("player_fall");
        } else if (Math.abs(this.player.body.velocity.x) > 30) {
            this.player.setTexture("player_run");
        } else {
            this.player.setTexture("player_idle");
        }
    }

    collectCrystal(player, crystal) {
        crystal.destroy();
    
        // Play crystal sound
        this.sound.play("crystalSound", {
            volume: 0.4
        });
    
        this.score += 10;
        this.collectedCrystals++;
    
        this.uiText.innerHTML =
            "Crystals: " +
            this.collectedCrystals +
            " / " +
            this.totalCrystals;
    }

    tryOpenDoor() {

        if (
            this.collectedCrystals >= this.totalCrystals &&
            !this.doorOpen
        ) {
    
            this.doorOpen = true;
    
            // Play win sound
            this.sound.play("winSound", {
                volume: 0.5
            });
    
            // Door opening animation
            this.gate.setTexture("door_mid");
    
            this.time.delayedCall(250, () => {
    
                this.gate.setTexture("door_open");
    
            });
    
            this.time.delayedCall(600, () => {
    
                this.completeLevel();
    
            });
        }
    }

    hitHazard() {

        if (this.gameOver) {
            return;
        }
    
        this.gameOver = true;
    
        this.player.setVelocity(0, 0);
        this.player.setAccelerationX(0);
    
        this.sound.play("spikeSound", {
            volume: 0.5
        });
    
        // Stop old music before restart
        this.bgMusic.stop();
    
        this.time.delayedCall(600, () => {
            this.scene.restart();
        });
    }

    completeLevel() {
        if (this.gameOver) {
            return;
        }
    
        this.gameOver = true;
    
        this.player.setVelocity(0, 0);
        this.player.setAccelerationX(0);
    
        // Stop music
        this.bgMusic.stop();
    
        this.endText.setText(
            "LEVEL COMPLETE!\nFinal Score: " + this.score + "\nPress R to Restart"
        );
    }
}