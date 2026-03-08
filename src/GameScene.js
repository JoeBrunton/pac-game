import Phaser from "phaser";

// Only player and enemy sprites remain
const playerUrl = new URL("./assets/actor.png", import.meta.url).href;
const enemyUrl = new URL("./assets/enemy.png", import.meta.url).href;

export default class GameScene extends Phaser.Scene {
    constructor() {
        super("GameScene");
    }

    preload() {
        this.load.spritesheet("player", playerUrl, { frameWidth: 32, frameHeight: 32 });
        this.load.spritesheet("enemy", enemyUrl, { frameWidth: 32, frameHeight: 32 });
    }

    create() {
        const groundY = 520;

        // Black background
        this.cameras.main.setBackgroundColor(0x000000);

        // Grey ground rectangle
        this.ground = this.add.rectangle(400, 568, 800, 64, 0x808080);
        this.physics.add.existing(this.ground, true); // static body

        // Player
        this.player = this.physics.add.sprite(120, groundY, "player");
        this.player.setGravityY(800);
        this.player.setCollideWorldBounds(true);

        // Enemies group
        this.enemies = this.physics.add.group();

        // Collisions
        this.physics.add.collider(this.player, this.ground);
        this.physics.add.collider(this.enemies, this.ground);
        this.physics.add.collider(this.player, this.enemies, this.hitEnemy, null, this);

        // Input
        this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
        this.input.on("pointerdown", () => this.jump());

        // Game speed
        this.gameSpeed = 200;

        // Enemy spawning
        this.time.addEvent({
            delay: Phaser.Math.Between(1200, 2000),
            callback: this.spawnEnemy,
            callbackScope: this,
            loop: true
        });

        // Speed increase over time
        this.time.addEvent({
            delay: 5000,
            callback: () => { this.gameSpeed += 20; },
            loop: true
        });
    }

    update() {
        // Jump with spacebar
        if (Phaser.Input.Keyboard.JustDown(this.spaceKey) && this.player.body.touching.down) {
            this.jump();
        }

        // Remove offscreen enemies
        this.enemies.children.each(enemy => {
            if (enemy.x < -50) enemy.destroy();
        });
    }

    jump() {
        if (this.player.body.touching.down) {
            this.player.setVelocityY(-350);
        }
    }

    spawnEnemy() {
        const groundY = 520;
        const enemy = this.enemies.create(850, groundY, "enemy");
        enemy.setVelocityX(-this.gameSpeed);
    }

    hitEnemy() {
        this.scene.restart();
    }
}