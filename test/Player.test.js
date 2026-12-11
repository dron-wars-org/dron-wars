import { describe, it, expect, vi, beforeEach } from 'vitest';
import Player from '../src/objects/Player';

// Mock Phaser Scene
class MockScene {
    constructor() {
        this.add = {
            existing: vi.fn(),
            graphics: vi.fn().mockReturnValue({
                fillStyle: vi.fn(),
                fillRect: vi.fn(),
                fillTriangle: vi.fn(),
                fillCircle: vi.fn(),
                destroy: vi.fn()
            })
        };
        this.physics = {
            add: {
                existing: vi.fn((gameObject) => {
                    // Crear body automáticamente cuando se añade física
                    gameObject.body = {
                        setSize: vi.fn(),
                        setCircle: vi.fn(),
                        setCollideWorldBounds: vi.fn(),
                        setVelocity: vi.fn(),
                        setVelocityX: vi.fn(),
                        setVelocityY: vi.fn(),
                        stop: vi.fn(),
                        velocity: {
                            x: 0,
                            y: 0,
                            normalize: vi.fn().mockReturnThis(),
                            scale: vi.fn()
                        }
                    };
                    return gameObject;
                })
            }
        };
        this.input = {
            keyboard: {
                createCursorKeys: vi.fn().mockReturnValue({
                    left: { isDown: false },
                    right: { isDown: false },
                    up: { isDown: false },
                    down: { isDown: false },
                    space: { isDown: false }
                }),
                addKeys: vi.fn().mockReturnValue({
                    left: { isDown: false },
                    right: { isDown: false },
                    up: { isDown: false },
                    down: { isDown: false },
                    space: { isDown: false }
                })
            }
        };
        this.sys = {
            updateList: { add: vi.fn(), remove: vi.fn() },
            displayList: { add: vi.fn(), remove: vi.fn() }
        };
    }
}

describe('Player', () => {
    let scene;
    let player;
    let bullets;

    beforeEach(() => {
        scene = new MockScene();
        bullets = { get: vi.fn() };
        scene.bullets = bullets;
        scene.inputManager = {
            state: { shoot: false },
            getMovementVector: vi.fn().mockReturnValue({ x: 0, y: 0 })
        };
        player = new Player(scene, 100, 100);
    });

    describe('Initialization', () => {
        it('should initialize with correct speed', () => {
            expect(player.speed).toBe(300);
        });

        it('should initialize with correct fire delay', () => {
            expect(player.fireDelay).toBe(200);
        });

        it('should set collision bounds', () => {
            expect(player.body.setCollideWorldBounds).toHaveBeenCalledWith(true);
        });

        it('should set correct body size', () => {
            expect(player.body.setSize).toHaveBeenCalledWith(50, 20);
        });
    });

    describe('Movement', () => {
        it('should move left from the input vector', () => {
            scene.inputManager.getMovementVector.mockReturnValue({ x: -1, y: 0 });
            player.update(1000);
            expect(player.body.setVelocity).toHaveBeenCalledWith(-300, 0);
        });

        it('should move right from the input vector', () => {
            scene.inputManager.getMovementVector.mockReturnValue({ x: 1, y: 0 });
            player.update(1000);
            expect(player.body.setVelocity).toHaveBeenCalledWith(300, 0);
        });

        it('should move up from the input vector', () => {
            scene.inputManager.getMovementVector.mockReturnValue({ x: 0, y: -1 });
            player.update(1000);
            expect(player.body.setVelocity).toHaveBeenCalledWith(0, -300);
        });

        it('should move down from the input vector', () => {
            scene.inputManager.getMovementVector.mockReturnValue({ x: 0, y: 1 });
            player.update(1000);
            expect(player.body.setVelocity).toHaveBeenCalledWith(0, 300);
        });

        it('should scale a diagonal vector by speed', () => {
            scene.inputManager.getMovementVector.mockReturnValue({ x: 0.5, y: -0.5 });
            player.update(1000);
            expect(player.body.setVelocity).toHaveBeenCalledWith(150, -150);
        });

        it('should stop when the input vector is zero', () => {
            player.update(1000);
            expect(player.body.setVelocity).toHaveBeenCalledWith(0, 0);
        });

        it('should stay put when the scene has no input manager', () => {
            scene.inputManager = null;
            player.body.setVelocity.mockClear();
            player.update(1000);
            expect(player.body.setVelocity).not.toHaveBeenCalled();
        });
    });

    describe('Shooting', () => {
        it('should take a bullet from the pool when shoot is held and cooldown expired', () => {
            const shot = { setActive: vi.fn(), setVisible: vi.fn(), body: { setVelocityX: vi.fn() } };
            bullets.get.mockReturnValue(shot);
            scene.inputManager.state.shoot = true;
            player.lastFired = 0;

            player.update(1000);

            expect(bullets.get).toHaveBeenCalledWith(150, 110);
            expect(shot.setActive).toHaveBeenCalledWith(true);
            expect(shot.setVisible).toHaveBeenCalledWith(true);
            expect(shot.body.setVelocityX).toHaveBeenCalledWith(500);
            expect(player.lastFired).toBe(1000);
        });

        it('should not shoot again before the cooldown', () => {
            scene.inputManager.state.shoot = true;
            player.lastFired = 1000;

            player.update(1100);

            expect(bullets.get).not.toHaveBeenCalled();
        });

        it('should not shoot when shoot is not held', () => {
            player.lastFired = 0;
            player.update(1000);
            expect(bullets.get).not.toHaveBeenCalled();
        });

        it('should leave the cooldown unchanged when the pool is empty', () => {
            bullets.get.mockReturnValue(null);
            scene.inputManager.state.shoot = true;
            player.lastFired = 0;

            player.update(1000);

            expect(player.lastFired).toBe(0);
        });
    });
});
