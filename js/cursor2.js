/* cursor2.js - 已移除 jQuery 依赖，改为纯原生实现 */
document.addEventListener('DOMContentLoaded', () => {
    // 如果已经存在 canvas，说明已经加载过了
    if (document.getElementById("clickCanvas")) return;

    // 创建画布
    const canvasContainer = document.createElement("div");
    canvasContainer.setAttribute("id", "clickCanvas");
    canvasContainer.style.cssText = "position:fixed;left:0;top:0;z-index:5201314;pointer-events:none;";
    document.body.appendChild(canvasContainer);

    // 精简版 Canvas 引擎
    const createSketch = function(options) {
        const settings = Object.assign({
            fullscreen: true,
            autostart: true,
            autoclear: true,
            autopause: true,
            container: document.body,
            interval: 1,
            globals: true,
            retina: false,
            type: "canvas"
        }, options);

        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        settings.container.appendChild(canvas);
        
        settings.element = canvas;
        settings.context = ctx;

        if (settings.fullscreen) {
            settings.height = window.innerHeight;
            settings.width = window.innerWidth;
            canvas.height = settings.height;
            canvas.width = settings.width;
        }

        let running = false;
        let frame = null;
        let lastTime = 0;
        const callbacks = { update: null, draw: null, resize: null };

        function loop() {
            if (!running) return;
            if (settings.autoclear) ctx.clearRect(0, 0, canvas.width, canvas.height);
            if (callbacks.update) callbacks.update();
            if (callbacks.draw) callbacks.draw();
            frame = window.requestAnimationFrame(loop);
        }

        function start() { running = true; frame = window.requestAnimationFrame(loop); }
        function stop() { running = false; window.cancelAnimationFrame(frame); }

        settings.start = start;
        settings.stop = stop;
        settings.clear = () => ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (settings.autostart) start();

        return settings;
    };

    // 挂载全局方法，供绘制粒子调用
    const TWO_PI = 2 * Math.PI;
    const random = (min, max) => (max === undefined ? (min === undefined ? Math.random() : Math.random() * min) : Math.random() * (max - min) + min);
    const sin = Math.sin;
    const cos = Math.cos;

    // 粒子类
    class Particle {
        constructor(x, y, radius) {
            this.alive = true;
            this.radius = radius || 10;
            this.wander = 0.15;
            this.theta = random(TWO_PI);
            this.drag = 0.92;
            this.color = "#ffeb3b";
            this.x = x || 0;
            this.y = y || 0;
            this.vx = 0;
            this.vy = 0;
        }

        init(x, y, radius) {
            this.alive = true;
            this.radius = radius || 10;
            this.wander = 0.15;
            this.theta = random(TWO_PI);
            this.drag = 0.92;
            this.color = "#ffeb3b";
            this.x = x || 0;
            this.y = y || 0;
            this.vx = 0;
            this.vy = 0;
        }

        move() {
            this.x += this.vx;
            this.y += this.vy;
            this.vx *= this.drag;
            this.vy *= this.drag;
            this.theta += random(-0.5, 0.5) * this.wander;
            this.vx += 0.1 * sin(this.theta);
            this.vy += 0.1 * cos(this.theta);
            this.radius *= 0.96;
            this.alive = this.radius > 0.5;
        }

        draw(ctx) {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, TWO_PI);
            ctx.fillStyle = this.color;
            ctx.fill();
        }
    }

    // 初始化引擎
    const sketch = createSketch({
        container: document.getElementById("clickCanvas")
    });

    const maxParticles = 50;
    const colors = ["#5ee4ff", "#f44033", "#ffeb3b", "#F38630", "#FA6900", "#f403e8", "#F9D423"];
    const activeParticles = [];
    const pool = [];

    // 喷射粒子
    sketch.spawn = function(x, y) {
        if (activeParticles.length >= maxParticles) {
            pool.push(activeParticles.shift());
        }
        const particle = pool.length ? pool.pop() : new Particle();
        particle.init(x, y, random(5, 20));
        particle.wander = random(0.5, 2);
        particle.color = random(colors) || colors[0];
        particle.drag = random(0.9, 0.99);
        
        const theta = random(TWO_PI);
        const force = random(1, 5);
        particle.vx = sin(theta) * force;
        particle.vy = cos(theta) * force;
        
        activeParticles.push(particle);
    };

    // 更新粒子位置
    sketch.update = function() {
        for (let i = activeParticles.length - 1; i >= 0; i--) {
            const p = activeParticles[i];
            if (p.alive) {
                p.move();
            } else {
                pool.push(activeParticles.splice(i, 1)[0]);
            }
        }
    };

    // 绘制粒子
    sketch.draw = function() {
        const ctx = sketch.context;
        ctx.globalCompositeOperation = "lighter"; // 发光混合模式
        for (let i = activeParticles.length - 1; i >= 0; i--) {
            activeParticles[i].draw(ctx);
        }
    };

    // 监听点击事件
    document.addEventListener("mousedown", function(e) {
        const targetTag = e.target.nodeName;
        // 排除输入框、链接、按钮等交互元素，防止影响输入体验
        if (["TEXTAREA", "INPUT", "A", "I", "IMG", "BUTTON"].includes(targetTag)) return;

        const count = random(15, 20);
        for (let i = 0; i < count; i++) {
            sketch.spawn(e.clientX, e.clientY);
        }
    });
});