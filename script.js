// ---------------- Variables ----------------
let tongueTimer = 0;
let tongueActive = false;
let tongueDir = 1;
let particles = [];
let scorePopups = [];
let applePulse = 0;
let paused = false;

let rainbowMode = false;
let rainbowTimer = 0;
let snakeColor = "#00cc00";

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const gridSize = 20;
let snake;
let food;
let dx;
let dy;
let score;
let highScore = localStorage.getItem("snakeHighScore") || 0;
let gameSpeed = 300;
let game;

const scoreDisplay = document.getElementById("score");
const highScoreDisplay = document.getElementById("highScore");

highScoreDisplay.innerText = highScore;

// ---------------- Sounds ----------------
const eatSound = new Audio("eat.mp3");
const goldSound = new Audio("gold.mp3");
const rainbowSound = new Audio("rainbow.mp3");
const gameOverSound = new Audio("gameover.mp3");

document.getElementById("startBtn").addEventListener("click", startGame);
document.getElementById("restartBtn").addEventListener("click", startGame);
document.addEventListener("keydown", changeDirection);

// ---------------- Start Game ----------------
function startGame(){

    snake = [{x:200,y:200}];
    dx = gridSize;
    dy = 0;
    score = 0;

    rainbowMode = false;
    snakeColor = "#00cc00";
    gameSpeed = 300;

    spawnFood();

    scoreDisplay.innerText = score;

    document.getElementById("gameOverScreen")?.remove();

    clearInterval(game);
    game = setInterval(gameLoop, gameSpeed);
}

// ---------------- Spawn Food ----------------
function spawnFood(){

    let validPosition = false;

    while(!validPosition){

        let rand = Math.random();
        let type = "normal";

        if(rand < 0.1) type = "gold";
        else if(rand < 0.15) type = "rainbow";

        food = {
            x: Math.floor(Math.random()*20)*gridSize,
            y: Math.floor(Math.random()*20)*gridSize,
            type: type,
            spawnTime: Date.now()
        };

        validPosition = true;

        for(let part of snake){
            if(part.x === food.x && part.y === food.y){
                validPosition = false;
            }
        }
    }
}

// ---------------- Change Direction ----------------
function changeDirection(event){

    if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(event.key)){
        event.preventDefault();
    }

    if(event.key === "ArrowUp" && dy === 0){ dx=0; dy=-gridSize; }
    if(event.key === "ArrowDown" && dy === 0){ dx=0; dy=gridSize; }
    if(event.key === "ArrowLeft" && dx === 0){ dx=-gridSize; dy=0; }
    if(event.key === "ArrowRight" && dx === 0){ dx=gridSize; dy=0; }
}

// ---------------- Move Snake ----------------
function move(){

    const head = { x: snake[0].x + dx, y: snake[0].y + dy };

    if(head.x < 0 || head.x >= 400 || head.y < 0 || head.y >= 400){
        gameOver();
        return;
    }

    for(let part of snake){
        if(head.x === part.x && head.y === part.y){
            gameOver();
            return;
        }
    }

    snake.unshift(head);

    // ---------------- Eating Food ----------------
    if(head.x === food.x && head.y === food.y){

        let points = 1;

        if(food.type === "gold") points = 5;
        if(food.type === "rainbow") points = 3;

        score += points;
scoreDisplay.innerText = score;
updateBackground(); // background reacts to score

        scorePopups.push({
            x: food.x,
            y: food.y,
            life:30,
            value: "+"+points
        });

        // Sounds
        if(food.type === "gold") goldSound.play();
        else if(food.type === "rainbow") rainbowSound.play();
        else eatSound.play();

        tongueActive = true;
        tongueTimer = 10;

        // Particles
        let particleCount = 10;

        if(food.type === "gold") particleCount = 25;
        if(food.type === "rainbow") particleCount = 30;

        for(let i=0;i<particleCount;i++){

            particles.push({
                x: food.x + 10,
                y: food.y + 10,
                dx: (Math.random()-0.5)*5,
                dy: (Math.random()-0.5)*5,
                life: 25,
                color:
                    food.type === "gold"
                    ? "gold"
                    : food.type === "rainbow"
                    ? `hsl(${Math.random()*360},100%,50%)`
                    : "yellow"
            });
        }

        // Rainbow power
        if(food.type === "rainbow"){

            rainbowMode = true;
            rainbowTimer = 300;
            snakeColor = `hsl(${Math.random()*360},100%,50%)`;

            gameSpeed = 120;
            clearInterval(game);
            game = setInterval(gameLoop, gameSpeed);
        }

        if(gameSpeed > 150 && !rainbowMode){
            gameSpeed -= 10;
            clearInterval(game);
            game = setInterval(gameLoop, gameSpeed);
        }

        spawnFood();

    } else {

        snake.pop();

    }
}

// ---------------- Draw ----------------
function draw(){

    ctx.clearRect(0,0,400,400);

    // Grid
    for(let x=0;x<400;x+=gridSize){
        for(let y=0;y<400;y+=gridSize){
            ctx.strokeStyle = "#1f4d1f";
            ctx.strokeRect(x,y,gridSize,gridSize);
        }
    }

    // Snake
    snake.forEach((part,index)=>{

        ctx.fillStyle = index===0 ? "#00ff00" : snakeColor;
        ctx.fillRect(part.x,part.y,gridSize,gridSize);

        ctx.strokeStyle="#003300";
        ctx.strokeRect(part.x,part.y,gridSize,gridSize);

        if(index===0){

            let eyeOffsetX=0, eyeOffsetY=0;

            if(dx>0) eyeOffsetX=3;
            if(dx<0) eyeOffsetX=-3;
            if(dy>0) eyeOffsetY=3;
            if(dy<0) eyeOffsetY=-3;

            ctx.fillStyle="black";

            ctx.beginPath();
            ctx.arc(part.x+6+eyeOffsetX,part.y+6+eyeOffsetY,2,0,Math.PI*2);
            ctx.fill();

            ctx.beginPath();
            ctx.arc(part.x+14+eyeOffsetX,part.y+6+eyeOffsetY,2,0,Math.PI*2);
            ctx.fill();

            // Tongue
            if(tongueActive){

                ctx.fillStyle="red";

                let tongueX = part.x + 10;
                let tongueY = part.y + 20;

                if(dy<0) tongueY = part.y - 2;
                if(dx<0) tongueX = part.x - 2;
                if(dx>0) tongueX = part.x + 22;

                if(dx!==0) tongueY += tongueDir*2;
                if(dy!==0) tongueX += tongueDir*2;

                ctx.fillRect(tongueX, tongueY, 4, 6);
            }
        }
    });

    // Apple
    applePulse+=0.1;
    let pulseSize=8+Math.sin(applePulse)*1.5;

    if(food.type==="gold"){
        ctx.shadowColor="gold";
        ctx.shadowBlur=15;
        ctx.fillStyle="gold";
    }
    else if(food.type==="rainbow"){
        ctx.shadowColor="white";
        ctx.shadowBlur=20;
        ctx.fillStyle=`hsl(${Math.random()*360},100%,50%)`;
    }
    else{
        ctx.shadowBlur=0;
        ctx.fillStyle="red";
    }

    ctx.beginPath();
    ctx.arc(food.x+10,food.y+10,pulseSize,0,Math.PI*2);
    ctx.fill();

    ctx.shadowBlur=0;

    // Stem
    ctx.fillStyle="brown";
    ctx.fillRect(food.x+9,food.y+2,2,4);

    // Leaf
    ctx.fillStyle="green";
    ctx.beginPath();
    ctx.arc(food.x+14,food.y+5,3,0,Math.PI*2);
    ctx.fill();

    // Sparkles
    for(let i=0;i<3;i++){
        ctx.fillStyle="white";
        ctx.beginPath();
        ctx.arc(food.x+Math.random()*20,food.y+Math.random()*20,1,0,Math.PI*2);
        ctx.fill();
    }
}

// ---------------- Game Loop ----------------
function gameLoop(){

    if(paused) return;

    if(food.type==="gold"){
        if(Date.now()-food.spawnTime>4000){
            spawnFood();
        }
    }

    if(rainbowMode){
        rainbowTimer--;
        if(rainbowTimer<=0){

            rainbowMode=false;
            snakeColor="#00cc00";
            gameSpeed=200;

            clearInterval(game);
            game=setInterval(gameLoop,gameSpeed);
        }
    }

    move();
    draw();
    drawScorePopups();
    drawParticles();

    if(tongueActive){
        tongueTimer--;
        tongueDir *= -1;
        if(tongueTimer<=0) tongueActive=false;
    }
}

game=setInterval(gameLoop,gameSpeed);

// ---------------- Game Over ----------------
function gameOver(){

    clearInterval(game);
    gameOverSound.play();

    if(score>highScore){
        highScore=score;
        localStorage.setItem("snakeHighScore",highScore);
        highScoreDisplay.innerText=highScore;
    }

    alert("Game Over! Score: "+score);
}

// ---------------- Score Popups ----------------
function drawScorePopups(){

    scorePopups.forEach((popup,index)=>{

        ctx.fillStyle="yellow";
        ctx.font="16px Arial";
        ctx.fillText(popup.value,popup.x,popup.y);

        popup.y-=1;
        popup.life--;

        if(popup.life<=0) scorePopups.splice(index,1);
    });
}

// ---------------- Particles ----------------
function drawParticles(){

    particles.forEach((p,index)=>{

        ctx.fillStyle=p.color;
        ctx.fillRect(p.x,p.y,2,2);

        p.x+=p.dx;
        p.y+=p.dy;
        p.life--;

        if(p.life<=0) particles.splice(index,1);
    });
}

// ================= BACKGROUND SYSTEM =================

const background = document.getElementById("background");

let particlesStarted = false;
let cloudsStarted = false;
let extraParticlesStarted = false;

// -------- Cloud Spawner --------
function spawnCloud(){

    const cloud = document.createElement("div");
    cloud.classList.add("cloud");

    cloud.style.top = Math.random()*window.innerHeight + "px";
    cloud.style.animationDuration = (40 + Math.random()*40) + "s";

    background.appendChild(cloud);

    setTimeout(()=>{ cloud.remove(); },80000);
}

// -------- Floating Particle Spawner --------
function spawnParticle(){

    const p = document.createElement("div");
    p.classList.add("bgParticle");

    p.style.left = Math.random()*window.innerWidth + "px";
    p.style.animationDuration = (6 + Math.random()*6) + "s";

    background.appendChild(p);

    setTimeout(()=>{ p.remove(); },12000);
}

// -------- Background Evolution --------
function updateBackground(){

    // Score 10 → glowing particles
    if(score >= 10 && !particlesStarted){

        particlesStarted = true;
        setInterval(spawnParticle,500);
    }

    // Score 25 → clouds appear
    if(score >= 25 && !cloudsStarted){

        cloudsStarted = true;
        setInterval(spawnCloud,8000);
    }

    // Score 50 → night mode
    if(score >= 50){

        document.body.classList.add("night");
    }

    // Score 75 → more particles
    if(score >= 75 && !extraParticlesStarted){

        extraParticlesStarted = true;
        setInterval(spawnParticle,250);
    }
}