// ---------------- Variables ----------------
let tongueTimer = 0;
let tongueActive = false;
let tongueDir = 1; // flick effect
let particles = [];
let scorePopups = [];
let applePulse = 0;
let paused = false;

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const gridSize = 20;
let snake;
let food;
let dx;
let dy;
let score;
let highScore = 0;
let gameSpeed = 300; // slower start
let game;

const scoreDisplay = document.getElementById("score");
const highScoreDisplay = document.getElementById("highScore");

document.getElementById("startBtn").addEventListener("click", startGame);
document.getElementById("restartBtn").addEventListener("click", startGame);
document.addEventListener("keydown", changeDirection);

// ---------------- Start Game ----------------
function startGame(){
    snake = [{x:200,y:200}];
    dx = gridSize;
    dy = 0;
    score = 0;
    gameSpeed = 300; // slower start
    spawnFood();
    scoreDisplay.innerText = score;
    clearInterval(game);
    game = setInterval(gameLoop, gameSpeed);
}

// ---------------- Spawn Food ----------------
function spawnFood(){
    let validPosition = false;
    while(!validPosition){
        food = {
            x: Math.floor(Math.random()*20)*gridSize,
            y: Math.floor(Math.random()*20)*gridSize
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
    if(event.key === "ArrowUp" && dy === 0){ dx=0; dy=-gridSize; }
    if(event.key === "ArrowDown" && dy === 0){ dx=0; dy=gridSize; }
    if(event.key === "ArrowLeft" && dx === 0){ dx=-gridSize; dy=0; }
    if(event.key === "ArrowRight" && dx === 0){ dx=gridSize; dy=0; }
}

// ---------------- Move Snake ----------------
function move(){
    const head = { x: snake[0].x + dx, y: snake[0].y + dy };

    // Wall collision
    if(head.x < 0 || head.x >= 400 || head.y < 0 || head.y >= 400){
        gameOver();
        return;
    }

    // Self collision
    for(let part of snake){
        if(head.x === part.x && head.y === part.y){
            gameOver();
            return;
        }
    }

    snake.unshift(head);

    // Eating food
    if(head.x === food.x && head.y === food.y){
        score++;
        scoreDisplay.innerText = score;
        scorePopups.push({x: food.x, y: food.y, life:30});
        tongueActive = true;
        tongueTimer = 10;

        // Particle explosion
        for(let i=0;i<10;i++){
            particles.push({
                x: food.x + 10,
                y: food.y + 10,
                dx: (Math.random()-0.5)*4,
                dy: (Math.random()-0.5)*4,
                life: 20
            });
        }

        // Gradual speed increase (smaller change)
        if(gameSpeed > 150){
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
        ctx.fillStyle = index===0?"#00ff00":"#00cc00";
        ctx.fillRect(part.x,part.y,gridSize,gridSize);
        ctx.strokeStyle="#003300";
        ctx.strokeRect(part.x,part.y,gridSize,gridSize);

        // Eyes on head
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

            // Flicking tongue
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
    ctx.fillStyle="red";
    ctx.beginPath();
    ctx.arc(food.x+10,food.y+10,pulseSize,0,Math.PI*2);
    ctx.fill();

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

    move();
    draw();
    drawScorePopups();

    // Tongue countdown
    if(tongueActive){
        tongueTimer--;
        tongueDir *= -1; // flick effect
        if(tongueTimer<=0) tongueActive=false;
    }

    // Particles
    drawParticles();
}

game=setInterval(gameLoop,gameSpeed);

// ---------------- Game Over ----------------
function gameOver(){
    clearInterval(game);
    if(score>highScore){
        highScore=score;
        highScoreDisplay.innerText=highScore;
    }
    alert("Game Over! Score: "+score);
}

// ---------------- Score Popups ----------------
function drawScorePopups(){
    scorePopups.forEach((popup,index)=>{
        ctx.fillStyle="yellow";
        ctx.font="16px Arial";
        ctx.fillText("+1",popup.x,popup.y);
        popup.y-=1;
        popup.life--;
        if(popup.life<=0) scorePopups.splice(index,1);
    });
}

// ---------------- Particles ----------------
function drawParticles(){
    particles.forEach((p,index)=>{
        ctx.fillStyle="yellow";
        ctx.fillRect(p.x,p.y,2,2);
        p.x+=p.dx;
        p.y+=p.dy;
        p.life--;
        if(p.life<=0) particles.splice(index,1);
    });
}


function changeDirection(event){
    // Prevent arrow keys from scrolling the page
    if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(event.key)){
        event.preventDefault();
    }

    if(event.key === "ArrowUp" && dy === 0){ dx=0; dy=-gridSize; }
    if(event.key === "ArrowDown" && dy === 0){ dx=0; dy=gridSize; }
    if(event.key === "ArrowLeft" && dx === 0){ dx=-gridSize; dy=0; }
    if(event.key === "ArrowRight" && dx === 0){ dx=gridSize; dy=0; }
}