class Snake {
    constructor(gameSize, gridSize = 20) {
        this.gameSize = gameSize;
        this.gridSize = gridSize;
        this.reset();
    }

    reset() {
        // 蛇的初始位置在画布中央
        const startX = Math.floor(this.gameSize.width / this.gridSize / 2);
        const startY = Math.floor(this.gameSize.height / this.gridSize / 2);
        
        this.body = [
            { x: startX, y: startY },
            { x: startX - 1, y: startY },
            { x: startX - 2, y: startY }
        ];
        
        this.direction = { x: 1, y: 0 }; // 初始向右移动
        this.nextDirection = { x: 1, y: 0 };
        this.growPending = 0;
    }

    updateDirection(newDirection) {
        // 防止直接反向移动
        if (this.direction.x + newDirection.x === 0 && this.direction.y + newDirection.y === 0) {
            return;
        }
        this.nextDirection = newDirection;
    }

    move() {
        // 更新方向
        this.direction = { ...this.nextDirection };

        // 计算新的头部位置
        const head = { ...this.body[0] };
        head.x += this.direction.x;
        head.y += this.direction.y;

        // 将新头部添加到身体前端
        this.body.unshift(head);

        // 如果不需要增长，则移除尾部
        if (this.growPending > 0) {
            this.growPending--;
        } else {
            this.body.pop();
        }
    }

    grow() {
        this.growPending++;
    }

    checkSelfCollision() {
        const head = this.body[0];
        
        // 检查头部是否与身体其他部分碰撞（从第二个元素开始检查）
        for (let i = 1; i < this.body.length; i++) {
            if (head.x === this.body[i].x && head.y === this.body[i].y) {
                return true;
            }
        }
        return false;
    }

    checkWallCollision() {
        const head = this.body[0];
        const maxX = this.gameSize.width / this.gridSize;
        const maxY = this.gameSize.height / this.gridSize;

        return head.x < 0 || head.x >= maxX || head.y < 0 || head.y >= maxY;
    }

    checkFoodCollision(food) {
        const head = this.body[0];
        const foodPos = food.getPosition();
        return head.x === foodPos.x && head.y === foodPos.y;
    }

    draw(ctx) {
        // 绘制蛇身
        this.body.forEach((segment, index) => {
            // 蛇头使用不同颜色
            if (index === 0) {
                ctx.fillStyle = '#e74c3c'; // 红色头部
            } else {
                // 蛇身使用渐变色
                const colorValue = Math.max(50, 200 - index * 2);
                ctx.fillStyle = `rgb(46, ${colorValue}, 113)`;
            }

            ctx.fillRect(
                segment.x * this.gridSize,
                segment.y * this.gridSize,
                this.gridSize - 1,
                this.gridSize - 1
            );

            // 添加圆角效果
            ctx.strokeStyle = '#2c3e50';
            ctx.lineWidth = 1;
            ctx.strokeRect(
                segment.x * this.gridSize,
                segment.y * this.gridSize,
                this.gridSize - 1,
                this.gridSize - 1
            );

            // 为蛇头添加眼睛
            if (index === 0) {
                ctx.fillStyle = '#ffffff';
                const eyeSize = this.gridSize / 5;
                
                // 根据方向确定眼睛位置
                let eye1X, eye1Y, eye2X, eye2Y;
                
                if (this.direction.x === 1) { // 向右
                    eye1X = segment.x * this.gridSize + this.gridSize - eyeSize * 2;
                    eye1Y = segment.y * this.gridSize + eyeSize;
                    eye2X = segment.x * this.gridSize + this.gridSize - eyeSize * 2;
                    eye2Y = segment.y * this.gridSize + this.gridSize - eyeSize * 2;
                } else if (this.direction.x === -1) { // 向左
                    eye1X = segment.x * this.gridSize + eyeSize;
                    eye1Y = segment.y * this.gridSize + eyeSize;
                    eye2X = segment.x * this.gridSize + eyeSize;
                    eye2Y = segment.y * this.gridSize + this.gridSize - eyeSize * 2;
                } else if (this.direction.y === 1) { // 向下
                    eye1X = segment.x * this.gridSize + eyeSize;
                    eye1Y = segment.y * this.gridSize + this.gridSize - eyeSize * 2;
                    eye2X = segment.x * this.gridSize + this.gridSize - eyeSize * 2;
                    eye2Y = segment.y * this.gridSize + this.gridSize - eyeSize * 2;
                } else { // 向上
                    eye1X = segment.x * this.gridSize + eyeSize;
                    eye1Y = segment.y * this.gridSize + eyeSize;
                    eye2X = segment.x * this.gridSize + this.gridSize - eyeSize * 2;
                    eye2Y = segment.y * this.gridSize + eyeSize;
                }
                
                ctx.fillRect(eye1X, eye1Y, eyeSize, eyeSize);
                ctx.fillRect(eye2X, eye2Y, eyeSize, eyeSize);
            }
        });
    }

    getHead() {
        return { ...this.body[0] };
    }

    getLength() {
        return this.body.length;
    }
}
