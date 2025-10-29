class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.gridSize = 20;
        this.gameSize = {
            width: this.canvas.width,
            height: this.canvas.height
        };

        // 游戏状态
        this.state = 'ready'; // ready, playing, paused, gameOver
        this.score = 0;
        this.highScore = this.loadHighScore();
        this.speed = 10; // 默认速度（提高速度）
        this.updateCounter = 0;
        
        // 游戏设置
        this.showGrid = false;
        this.debug = true; // 启用调试模式

        // 初始化游戏对象
        this.snake = new Snake(this.gameSize, this.gridSize);
        this.food = new Food(this.gameSize, this.gridSize);
        this.inputHandler = new InputHandler(this);
        this.gameLoop = new GameLoop(this);
        this.touchControls = new TouchControls(this);

        // 初始化食物位置
        this.food.spawn(this.snake.body);
        console.log('游戏初始化完成:');
        console.log('蛇初始位置:', this.snake.body);
        console.log('食物初始位置:', this.food.getPosition());

        // 初始化UI
        this.initializeUI();
        
        // 开始游戏循环（但不更新游戏逻辑）
        this.gameLoop.start();
    }

    initializeUI() {
        // 更新分数显示
        this.updateScoreDisplay();
        
        // 设置按钮状态
        this.updateButtonStates();
        
        // 隐藏游戏结束覆盖层（如果显示的话）
        const overlay = document.getElementById('gameOverlay');
        overlay.classList.add('hidden');
    }

    start() {
        if (this.state === 'ready' || this.state === 'gameOver') {
            this.resetGame();
            this.state = 'playing';
            this.updateUI();
            console.log('游戏开始！');
        }
    }

    togglePause() {
        if (this.state === 'playing') {
            this.state = 'paused';
        } else if (this.state === 'paused') {
            this.state = 'playing';
        }
        this.updateUI();
    }

    resume() {
        if (this.state === 'paused') {
            this.state = 'playing';
            this.updateUI();
        }
    }

    restart() {
        this.resetGame();
        this.state = 'playing';
        this.updateUI();
        console.log('游戏重新开始！');
    }

    resetGame() {
        this.snake.reset();
        this.food.spawn(this.snake.body);
        this.score = 0;
        this.updateCounter = 0;
        this.updateScoreDisplay();
    }

    update() {
        // 移动蛇
        this.snake.move();

        // 检查碰撞
        if (this.checkCollisions()) {
            this.gameOver();
            return;
        }

        // 检查是否吃到食物
        if (this.snake.checkFoodCollision(this.food)) {
            this.eatFood();
        } else {
            // 调试输出：显示蛇和食物的位置
            if (this.debug) {
                const head = this.snake.getHead();
                const foodPos = this.food.getPosition();
                console.log(`蛇头位置: (${head.x}, ${head.y}), 食物位置: (${foodPos.x}, ${foodPos.y})`);
            }
        }
    }

    checkCollisions() {
        // 检查墙壁碰撞
        if (this.snake.checkWallCollision()) {
            console.log('撞墙了！');
            return true;
        }

        // 检查自身碰撞
        if (this.snake.checkSelfCollision()) {
            console.log('撞到自己了！');
            return true;
        }

        return false;
    }

    eatFood() {
        // 增加分数
        this.score += 10;
        
        // 蛇增长
        this.snake.grow();
        
        // 生成新食物
        this.food.spawn(this.snake.body);
        
        // 播放吃到食物的音效（如果有的话）
        this.food.onEaten();
        
        // 更新分数显示
        this.updateScoreDisplay();
        
        // 检查是否打破最高分
        if (this.score > this.highScore) {
            this.highScore = this.score;
            this.saveHighScore();
            this.updateScoreDisplay();
        }

        console.log(`吃到食物！当前得分: ${this.score}`);
    }

    gameOver() {
        this.state = 'gameOver';
        this.updateUI();
        console.log('游戏结束！最终得分:', this.score);
    }

    setSpeed(newSpeed) {
        this.speed = newSpeed;
        console.log(`游戏速度设置为: ${this.speed}`);
    }

    updateUI() {
        const overlay = document.getElementById('gameOverlay');
        const overlayTitle = document.getElementById('overlayTitle');
        const overlayMessage = document.getElementById('overlayMessage');

        switch (this.state) {
            case 'ready':
                overlayTitle.textContent = '贪吃蛇游戏';
                overlayMessage.textContent = '按空格键开始游戏';
                overlay.classList.remove('hidden');
                break;
                
            case 'playing':
                overlay.classList.add('hidden');
                break;
                
            case 'paused':
                overlayTitle.textContent = '游戏暂停';
                overlayMessage.textContent = '按空格键继续游戏';
                overlay.classList.remove('hidden');
                break;
                
            case 'gameOver':
                overlayTitle.textContent = '游戏结束';
                overlayMessage.textContent = `最终得分: ${this.score}`;
                overlay.classList.remove('hidden');
                break;
        }

        this.updateButtonStates();
    }

    updateButtonStates() {
        const startBtn = document.getElementById('startBtn');
        const pauseBtn = document.getElementById('pauseBtn');
        const restartBtn = document.getElementById('restartBtn');

        switch (this.state) {
            case 'ready':
                startBtn.disabled = false;
                pauseBtn.disabled = true;
                restartBtn.disabled = true;
                break;
                
            case 'playing':
                startBtn.disabled = true;
                pauseBtn.disabled = false;
                restartBtn.disabled = false;
                break;
                
            case 'paused':
                startBtn.disabled = true;
                pauseBtn.disabled = false;
                restartBtn.disabled = false;
                break;
                
            case 'gameOver':
                startBtn.disabled = false;
                pauseBtn.disabled = true;
                restartBtn.disabled = false;
                break;
        }
    }

    updateScoreDisplay() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('high-score').textContent = this.highScore;
    }

    loadHighScore() {
        try {
            const saved = localStorage.getItem('snakeHighScore');
            return saved ? parseInt(saved) : 0;
        } catch (error) {
            console.warn('无法读取最高分:', error);
            return 0;
        }
    }

    saveHighScore() {
        try {
            localStorage.setItem('snakeHighScore', this.highScore.toString());
        } catch (error) {
            console.warn('无法保存最高分:', error);
        }
    }

    // 调试功能
    toggleGrid() {
        this.showGrid = !this.showGrid;
        console.log(`网格显示: ${this.showGrid ? '开启' : '关闭'}`);
    }

    toggleDebug() {
        this.debug = !this.debug;
        if (this.debug) {
            this.gameLoop.enablePerformanceMonitor();
        }
        console.log(`调试模式: ${this.debug ? '开启' : '关闭'}`);
    }

    // 清理资源
    destroy() {
        this.gameLoop.stop();
        this.inputHandler.cleanup();
    }
}

// 当页面加载完成后初始化游戏
window.addEventListener('DOMContentLoaded', () => {
    // 给用户一点时间看到初始界面
    setTimeout(() => {
        window.game = new Game();
        console.log('贪吃蛇游戏初始化完成！');
        console.log('使用方向键或WASD控制蛇的移动');
        console.log('空格键：开始/暂停游戏');
        console.log('R键：重新开始游戏');
        console.log('1/2/3键：选择难度');
    }, 100);
});

// 页面卸载时清理游戏
window.addEventListener('beforeunload', () => {
    if (window.game) {
        window.game.destroy();
    }
});
