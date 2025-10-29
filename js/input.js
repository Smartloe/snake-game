class InputHandler {
    constructor(game) {
        this.game = game;
        this.keys = {};
        this.setupEventListeners();
    }

    setupEventListeners() {
        // 键盘按下事件
        document.addEventListener('keydown', (event) => {
            this.keys[event.key] = true;
            this.handleKeyDown(event);
        });

        // 键盘释放事件
        document.addEventListener('keyup', (event) => {
            this.keys[event.key] = false;
        });

        // 按钮点击事件
        document.getElementById('startBtn').addEventListener('click', () => {
            this.game.start();
        });

        document.getElementById('pauseBtn').addEventListener('click', () => {
            this.game.togglePause();
        });

        document.getElementById('restartBtn').addEventListener('click', () => {
            this.game.restart();
        });

        // 难度选择按钮
        const difficultyButtons = document.querySelectorAll('.difficulty-btn');
        difficultyButtons.forEach(button => {
            button.addEventListener('click', (event) => {
                const difficulty = event.target.dataset.difficulty;
                this.setDifficulty(difficulty);
                
                // 更新按钮状态
                difficultyButtons.forEach(btn => btn.classList.remove('active'));
                event.target.classList.add('active');
            });
        });

        // 防止方向键滚动页面
        window.addEventListener('keydown', (event) => {
            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) {
                event.preventDefault();
            }
        });
    }

    handleKeyDown(event) {
        const key = event.key.toLowerCase();
        
        switch (key) {
            case 'arrowup':
            case 'w':
                this.game.snake.updateDirection({ x: 0, y: -1 });
                break;
                
            case 'arrowdown':
            case 's':
                this.game.snake.updateDirection({ x: 0, y: 1 });
                break;
                
            case 'arrowleft':
            case 'a':
                this.game.snake.updateDirection({ x: -1, y: 0 });
                break;
                
            case 'arrowright':
            case 'd':
                this.game.snake.updateDirection({ x: 1, y: 0 });
                break;
                
            case ' ':
                // 空格键：开始/暂停游戏
                if (this.game.state === 'ready' || this.game.state === 'gameOver') {
                    this.game.start();
                } else if (this.game.state === 'playing') {
                    this.game.togglePause();
                } else if (this.game.state === 'paused') {
                    this.game.resume();
                }
                break;
                
            case 'r':
                // R键：重新开始游戏
                this.game.restart();
                break;
                
            case '1':
                this.setDifficulty('easy');
                this.updateDifficultyButtons('easy');
                break;
                
            case '2':
                this.setDifficulty('medium');
                this.updateDifficultyButtons('medium');
                break;
                
            case '3':
                this.setDifficulty('hard');
                this.updateDifficultyButtons('hard');
                break;
        }
    }

    setDifficulty(difficulty) {
        let speed;
        
        switch (difficulty) {
            case 'easy':
                speed = 8; // 慢速
                break;
            case 'medium':
                speed = 12; // 中速
                break;
            case 'hard':
                speed = 16; // 快速
                break;
            default:
                speed = 12;
        }
        
        this.game.setSpeed(speed);
        console.log(`难度设置为: ${difficulty}, 速度: ${speed}`);
    }

    updateDifficultyButtons(activeDifficulty) {
        const buttons = document.querySelectorAll('.difficulty-btn');
        buttons.forEach(button => {
            if (button.dataset.difficulty === activeDifficulty) {
                button.classList.add('active');
            } else {
                button.classList.remove('active');
            }
        });
    }

    // 检查特定按键是否被按下
    isKeyPressed(key) {
        return this.keys[key] || false;
    }

    // 获取当前按下的方向键
    getCurrentDirection() {
        if (this.isKeyPressed('ArrowUp') || this.isKeyPressed('w')) {
            return { x: 0, y: -1 };
        } else if (this.isKeyPressed('ArrowDown') || this.isKeyPressed('s')) {
            return { x: 0, y: 1 };
        } else if (this.isKeyPressed('ArrowLeft') || this.isKeyPressed('a')) {
            return { x: -1, y: 0 };
        } else if (this.isKeyPressed('ArrowRight') || this.isKeyPressed('d')) {
            return { x: 1, y: 0 };
        }
        return null;
    }

    // 清理事件监听器（如果需要）
    cleanup() {
        // 这里可以添加清理逻辑，如果需要的话
        document.removeEventListener('keydown', this.handleKeyDown);
        document.removeEventListener('keyup', this.handleKeyUp);
    }
}

// 移动设备触摸控制支持
class TouchControls {
    constructor(game) {
        this.game = game;
        this.setupTouchControls();
    }

    setupTouchControls() {
        const canvas = document.getElementById('gameCanvas');
        
        // 触摸开始事件
        canvas.addEventListener('touchstart', (event) => {
            event.preventDefault();
            this.handleTouch(event.touches[0]);
        });

        // 触摸移动事件
        canvas.addEventListener('touchmove', (event) => {
            event.preventDefault();
            this.handleTouch(event.touches[0]);
        });

        // 防止页面滚动
        document.body.addEventListener('touchmove', (event) => {
            if (event.target === canvas) {
                event.preventDefault();
            }
        }, { passive: false });
    }

    handleTouch(touch) {
        const canvas = document.getElementById('gameCanvas');
        const rect = canvas.getBoundingClientRect();
        
        const touchX = touch.clientX - rect.left;
        const touchY = touch.clientY - rect.top;
        
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        
        const deltaX = touchX - centerX;
        const deltaY = touchY - centerY;
        
        // 根据触摸位置相对于中心点的方向来决定蛇的移动方向
        if (Math.abs(deltaX) > Math.abs(deltaY)) {
            // 水平方向移动
            if (deltaX > 0) {
                this.game.snake.updateDirection({ x: 1, y: 0 }); // 右
            } else {
                this.game.snake.updateDirection({ x: -1, y: 0 }); // 左
            }
        } else {
            // 垂直方向移动
            if (deltaY > 0) {
                this.game.snake.updateDirection({ x: 0, y: 1 }); // 下
            } else {
                this.game.snake.updateDirection({ x: 0, y: -1 }); // 上
            }
        }
    }
}
