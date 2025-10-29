class GameLoop {
    constructor(game) {
        this.game = game;
        this.lastTime = 0;
        this.accumulator = 0;
        this.step = 1 / 60; // 60 FPS
        this.frameId = null;
        this.isRunning = false;
    }

    start() {
        if (this.isRunning) return;
        
        this.isRunning = true;
        this.lastTime = performance.now();
        this.frameId = requestAnimationFrame((timestamp) => this.loop(timestamp));
    }

    stop() {
        if (!this.isRunning) return;
        
        this.isRunning = false;
        if (this.frameId) {
            cancelAnimationFrame(this.frameId);
            this.frameId = null;
        }
    }

    loop(currentTime) {
        if (!this.isRunning) return;

        // 计算时间增量
        const deltaTime = (currentTime - this.lastTime) / 1000;
        this.lastTime = currentTime;

        // 累加时间
        this.accumulator += deltaTime;

        // 固定时间步长更新
        while (this.accumulator >= this.step) {
            this.update(this.step);
            this.accumulator -= this.step;
        }

        // 渲染
        this.render();

        // 继续循环
        this.frameId = requestAnimationFrame((timestamp) => this.loop(timestamp));
    }

    update(deltaTime) {
        if (this.game.state !== 'playing') return;

        // 根据游戏速度控制更新频率
        this.game.updateCounter += deltaTime;
        const updateInterval = 1 / this.game.speed;

        if (this.game.updateCounter >= updateInterval) {
            this.game.update();
            this.game.updateCounter = 0;
        }
    }

    render() {
        const ctx = this.game.ctx;
        const canvas = this.game.canvas;

        // 清除画布
        ctx.fillStyle = '#1a1a1a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // 绘制网格（可选）
        if (this.game.showGrid) {
            this.drawGrid();
        }

        // 绘制游戏元素
        this.game.food.draw(ctx);
        this.game.snake.draw(ctx);

        // 绘制游戏状态信息
        this.drawGameInfo();

        // 如果游戏结束，绘制结束画面
        if (this.game.state === 'gameOver') {
            this.drawGameOver();
        }
    }

    drawGrid() {
        const ctx = this.game.ctx;
        const canvas = this.game.canvas;
        const gridSize = this.game.gridSize;

        ctx.strokeStyle = '#2a2a2a';
        ctx.lineWidth = 0.5;

        // 绘制垂直线
        for (let x = 0; x <= canvas.width; x += gridSize) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, canvas.height);
            ctx.stroke();
        }

        // 绘制水平线
        for (let y = 0; y <= canvas.height; y += gridSize) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(canvas.width, y);
            ctx.stroke();
        }
    }

    drawGameInfo() {
        const ctx = this.game.ctx;
        const canvas = this.game.canvas;

        // 绘制分数信息
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.font = '14px Arial';
        ctx.textAlign = 'left';
        ctx.fillText(`得分: ${this.game.score}`, 10, 20);
        ctx.fillText(`长度: ${this.game.snake.getLength()}`, 10, 40);

        // 如果游戏暂停，显示暂停信息
        if (this.game.state === 'paused') {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            ctx.fillStyle = '#ffffff';
            ctx.font = '24px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('游戏暂停', canvas.width / 2, canvas.height / 2 - 20);
            ctx.font = '16px Arial';
            ctx.fillText('按空格键继续', canvas.width / 2, canvas.height / 2 + 20);
        }
    }

    drawGameOver() {
        const ctx = this.game.ctx;
        const canvas = this.game.canvas;

        // 半透明黑色背景
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // 游戏结束文字
        ctx.fillStyle = '#e74c3c';
        ctx.font = 'bold 32px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('游戏结束!', canvas.width / 2, canvas.height / 2 - 40);

        // 最终得分
        ctx.fillStyle = '#ffffff';
        ctx.font = '20px Arial';
        ctx.fillText(`最终得分: ${this.game.score}`, canvas.width / 2, canvas.height / 2);

        // 重新开始提示
        ctx.font = '16px Arial';
        ctx.fillText('按 R 键或点击重新开始按钮', canvas.width / 2, canvas.height / 2 + 40);
    }

    // 性能监控（可选）
    enablePerformanceMonitor() {
        this.fps = 0;
        this.frameCount = 0;
        this.lastFpsUpdate = performance.now();

        setInterval(() => {
            const currentTime = performance.now();
            const elapsed = (currentTime - this.lastFpsUpdate) / 1000;
            
            if (elapsed >= 1) {
                this.fps = Math.round(this.frameCount / elapsed);
                this.frameCount = 0;
                this.lastFpsUpdate = currentTime;
                
                // 在控制台显示FPS（可选）
                if (this.game.debug) {
                    console.log(`FPS: ${this.fps}`);
                }
            }
        }, 1000);

        // 在渲染时计数
        const originalRender = this.render.bind(this);
        this.render = () => {
            this.frameCount++;
            originalRender();
            
            // 在画布上显示FPS（可选）
            if (this.game.debug) {
                const ctx = this.game.ctx;
                ctx.fillStyle = '#ffffff';
                ctx.font = '12px Arial';
                ctx.textAlign = 'right';
                ctx.fillText(`FPS: ${this.fps}`, this.game.canvas.width - 10, 20);
            }
        };
    }
}
