class Food {
    constructor(gameSize, gridSize = 20) {
        this.gameSize = gameSize;
        this.gridSize = gridSize;
        this.position = { x: 0, y: 0 };
        this.colors = [
            '#f39c12', // 橙色
            '#e74c3c', // 红色
            '#9b59b6', // 紫色
            '#3498db', // 蓝色
            '#1abc9c', // 青色
            '#f1c40f'  // 黄色
        ];
        this.currentColorIndex = 0;
        // 生成初始食物位置
        this.spawn();
    }

    spawn(snakeBody = []) {
        const maxX = this.gameSize.width / this.gridSize;
        const maxY = this.gameSize.height / this.gridSize;
        
        let newPosition;
        let attempts = 0;
        const maxAttempts = 100; // 防止无限循环
        
        do {
            newPosition = {
                x: Math.floor(Math.random() * maxX),
                y: Math.floor(Math.random() * maxY)
            };
            attempts++;
        } while (this.isPositionOccupied(newPosition, snakeBody) && attempts < maxAttempts);
        
        this.position = newPosition;
        
        // 循环使用颜色
        this.currentColorIndex = (this.currentColorIndex + 1) % this.colors.length;
    }

    isPositionOccupied(position, snakeBody) {
        if (!snakeBody || snakeBody.length === 0) {
            return false;
        }
        
        return snakeBody.some(segment => 
            segment.x === position.x && segment.y === position.y
        );
    }

    draw(ctx) {
        const x = this.position.x * this.gridSize;
        const y = this.position.y * this.gridSize;
        const size = this.gridSize;
        const color = this.colors[this.currentColorIndex];

        // 绘制食物主体（圆形）
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(
            x + size / 2,
            y + size / 2,
            size / 2 - 2,
            0,
            Math.PI * 2
        );
        ctx.fill();

        // 添加高光效果
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.beginPath();
        ctx.arc(
            x + size / 3,
            y + size / 3,
            size / 6,
            0,
            Math.PI * 2
        );
        ctx.fill();

        // 添加阴影效果
        ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
        ctx.shadowBlur = 3;
        ctx.shadowOffsetX = 2;
        ctx.shadowOffsetY = 2;
        
        // 重新绘制主体以应用阴影
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(
            x + size / 2,
            y + size / 2,
            size / 2 - 2,
            0,
            Math.PI * 2
        );
        ctx.fill();

        // 重置阴影
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;

        // 添加闪烁效果
        const time = Date.now() / 200;
        const pulse = Math.sin(time) * 0.1 + 0.9;
        
        ctx.fillStyle = `rgba(255, 255, 255, ${0.3 * pulse})`;
        ctx.beginPath();
        ctx.arc(
            x + size / 2,
            y + size / 2,
            size / 4,
            0,
            Math.PI * 2
        );
        ctx.fill();
    }

    getPosition() {
        return { ...this.position };
    }

    // 特殊效果：当蛇吃到食物时调用
    onEaten() {
        // 可以在这里添加吃到食物时的特效
        console.log('食物被吃掉了！');
    }
}
