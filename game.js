// part 1 - getting things from html

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const levelText = document.getElementById("levelText");
const healthText = document.getElementById("healthText");
const scoreText = document.getElementById("scoreText");

const message = document.getElementById("message");
const nameInput = document.getElementById("playerName");
const startButton = document.getElementById("startButton");
const highScores = document.getElementById("highScores");


// part 2 - game variables

let player;
let bullets = [];
let enemies = [];
let obstacles = [];
let powerups = [];

let keys = {};
let mouse = { x: 400, y: 250 };

let score = 0;
let level = 1;
let running = false;
let lastTime = 0;
let nextLevelTimer = 0;

let audioContext;


// part 3 - keyboard and mouse controls

document.addEventListener("keydown", function (e) {

    keys[e.key.toLowerCase()] = true;

    if (e.key === " " || e.key.startsWith("Arrow")) {
        e.preventDefault();
    }

});

document.addEventListener("keyup", function (e) {
    keys[e.key.toLowerCase()] = false;
});

window.addEventListener("blur", function () {
    keys = {};
});

canvas.addEventListener("mousemove", function (e) {

    let rect = canvas.getBoundingClientRect();

    mouse.x = (e.clientX - rect.left) * (canvas.width / rect.width);
    mouse.y = (e.clientY - rect.top) * (canvas.height / rect.height);

});

startButton.addEventListener("click", startGame);

// part 4 - starting the game

function startGame(){

    if(running)return;

    player={
        x:400,
        y:250,
        radius:14,
        speed:220,
        health:100,
        shootTimer:0,
        rapidTime:0,
        shieldTime:0
    };

    bullets=[];
    enemies=[];
    obstacles=[];
    powerups=[];

    keys={};
    score=0;
    level=1;
    nextLevelTimer=0;
    running=true;

    message.textContent="Survive the wave!";
    startButton.disabled=true;

    makeLevel();
    updateInfo();

    playSound(600,0.1);

    lastTime=performance.now();
    requestAnimationFrame(gameLoop);

}


// part 5 - sound

function playSound(frequency,duration){

    try{

        if(!audioContext){
            audioContext=new (window.AudioContext || window.webkitAudioContext)();
        }

        if(audioContext.state==="suspended"){
            audioContext.resume();
        }

        let oscillator=audioContext.createOscillator();
        let gain=audioContext.createGain();

        oscillator.type="square";
        oscillator.frequency.value=frequency;
        gain.gain.value=0.025;

        oscillator.connect(gain);
        gain.connect(audioContext.destination);

        oscillator.start();
        oscillator.stop(audioContext.currentTime+duration);

    }catch(error){
        console.log("Sound isn't available");
    }

}


// part 6 - creating levels

function makeLevel(){

    obstacles=[];

    let obstacleCount=Math.min(2+level,7);

    for(let i=0;i<obstacleCount;i++){

        let x=50+Math.random()*650;
        let y=50+Math.random()*350;

        // leave some space around the player
        if(Math.hypot(x+30-player.x,y+30-player.y)<100){
            continue;
        }

        obstacles.push({
            x:x,
            y:y,
            width:60,
            height:60
        });

    }

    let enemyCount=4+level*2;

    for(let i=0;i<enemyCount;i++){

        let side=Math.floor(Math.random()*4);
        let x,y;

        if(side===0){
            x=Math.random()*800;
            y=10;
        }else if(side===1){
            x=790;
            y=Math.random()*500;
        }else if(side===2){
            x=Math.random()*800;
            y=490;
        }else{
            x=10;
            y=Math.random()*500;
        }

        enemies.push({
            x:x,
            y:y,
            radius:12,
            speed:45+level*5+Math.random()*15,
            health:level>=4 ? 2 : 1,
            hitTimer:0
        });

    }

}
// part 7 - checking collisions

function touching(a,b){

    let distance=Math.hypot(a.x-b.x,a.y-b.y);

    return distance<a.radius+b.radius;

}

function touchingWall(circle,wall){

    let closestX=Math.max(wall.x,Math.min(circle.x,wall.x+wall.width));
    let closestY=Math.max(wall.y,Math.min(circle.y,wall.y+wall.height));

    let dx=circle.x-closestX;
    let dy=circle.y-closestY;

    return dx*dx+dy*dy<circle.radius*circle.radius;

}

function hitsObstacle(object){

    for(let wall of obstacles){

        if(touchingWall(object,wall))return true;

    }

    return false;

} // part 8 - moving and shooting

function movePlayer(dt){

    let dx=0;
    let dy=0;

    if(keys["w"] || keys["arrowup"])dy--;
    if(keys["s"] || keys["arrowdown"])dy++;
    if(keys["a"] || keys["arrowleft"])dx--;
    if(keys["d"] || keys["arrowright"])dx++;

    let length=Math.hypot(dx,dy);

    if(length>0){dx/=length;
        dy/=length;
    }

    let oldX=player.x;
    let oldY=player.y;

    player.x+=dx*player.speed*dt;
    player.x=Math.max(player.radius,Math.min(800-player.radius,player.x));

    if(hitsObstacle(player)){
        player.x=oldX;
    }

    player.y+=dy*player.speed*dt;
    player.y=Math.max(player.radius,Math.min(500-player.radius,player.y));

    if(hitsObstacle(player)){
        player.y=oldY;
    }

    player.shootTimer-=dt;
    player.rapidTime=Math.max(0,player.rapidTime-dt);
    player.shieldTime=Math.max(0,player.shieldTime-dt);

    if(keys[" "] && player.shootTimer<=0){
        shoot();
    }

}

function shoot(){

    let angle=Math.atan2(mouse.y-player.y,mouse.x-player.x);

    bullets.push({
        x:player.x,
        y:player.y,
        radius:4,
        vx:Math.cos(angle)*450,
        vy:Math.sin(angle)*450
    });

    player.shootTimer=player.rapidTime>0 ? 0.1 : 0.28;

    playSound(500,0.04);

}


// part 9 - updating bullets and enemies

function updateBullets(dt){

    for(let i=bullets.length-1;i>=0;i--){

        let bullet=bullets[i];

        bullet.x+=bullet.vx*dt;
        bullet.y+=bullet.vy*dt;

        if(
            bullet.x<0 || bullet.x>800 ||
            bullet.y<0 || bullet.y>500 ||
            hitsObstacle(bullet)
        ){
            bullets.splice(i,1);
            continue;
        }

        for(let j=enemies.length-1;j>=0;j--){

            let enemy=enemies[j];

            if(touching(bullet,enemy)){

                enemy.health--;
                bullets.splice(i,1);

                if(enemy.health<=0){

                    score+=10;
                    maybeDropPowerup(enemy.x,enemy.y);
                    enemies.splice(j,1);
                    playSound(180,0.07);

                }

                break;

            }

        }

    }

}

function updateEnemies(dt){

    for(let enemy of enemies){

        enemy.hitTimer-=dt;

        let angle=Math.atan2(player.y-enemy.y,player.x-enemy.x);

        enemy.x+=Math.cos(angle)*enemy.speed*dt;
        enemy.y+=Math.sin(angle)*enemy.speed*dt;

        if(touching(enemy,player) && enemy.hitTimer<=0){

            if(player.shieldTime<=0){
                player.health-=10;
                playSound(100,0.1);
            }

            enemy.hitTimer=1;

        }

    }

}


// part 10 - powerups

function maybeDropPowerup(x,y){

    if(Math.random()>0.22)return;

    let types=["health","rapid","shield"];

    powerups.push({
        x:x,
        y:y,
        radius:10,
        type:types[Math.floor(Math.random()*types.length)]
    });

}

function updatePowerups(){

    for(let i=powerups.length-1;i>=0;i--){

        let item=powerups[i];

        if(touching(player,item)){

            if(item.type==="health"){
                player.health+=25;
            }

            if(item.type==="rapid"){
                player.rapidTime=8;
            }

            if(item.type==="shield"){
                player.shieldTime=5;
            }

            powerups.splice(i,1);
            playSound(750,0.15);

        }

    }

}
// parg1 - updating the game information

function updateInfo() {
        levelText.textContent = "Level: " + level;
            healthText.textContent = "Health: " + Math.max(0, player.health);
                scoreText.textContent = "Score: " + score;
}


// part 12 - drawing the game

function drawCircle(object, color) {
        ctx.fillStyle = color;
            ctx.beginPath();
                ctx.arc(object.x, object.y, object.radius, 0, Math.PI * 2);
                    ctx.fill();
}

function drawGame() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

            ctx.fillStyle = "gray";

                for (let wall of obstacles) {
                            ctx.fillRect(wall.x, wall.y, wall.width, wall.height);
                }

                    for (let item of powerups) {
                                let color = "green";
                            
                                    if (item.type === "rapid") color = "yellow";
                                        if (item.type === "shield") color = "purple";
                                    
                                            drawCircle(item, color);
                    }
                
                    for (let bullet of bullets) {
                                drawCircle(bullet, "yellow");
                    }
                
                    for (let enemy of enemies) {
                                drawCircle(enemy, "red");
                    }
                
                    if (player.shieldTime > 0) {
                                drawCircle(player, "purple");
                    } else {
                                drawCircle(player, "deepskyblue");
                    }
}

// part 13 - saving and showing high scores

function loadScores() {
        try {
                    let scores = JSON.parse(localStorage.getItem("lastWaveScores") || "[]");
                            return Array.isArray(scores) ? scores : [];
        } catch (error) {
                    return [];
        }
}

function showScores() {
        highScores.textContent = "";

            for (let entry of loadScores()) {
                        let item = document.createElement("li");
                                item.textContent = entry.name + ": " + entry.score;
                                        highScores.appendChild(item);
            }
        }

        function endGame() {
                running = false;
                    startButton.disabled = false;
                        message.textContent = "Game over! Score: " + score;

                            let scores = loadScores();
                                let name = nameInput.value.trim() || "Player";

                                    scores.push({ name: name, score: score });

                                        scores.sort(function (a, b) {
                                                    return b.score - a.score;
        });
    
        try {
                    localStorage.setItem("lastWaveScores", JSON.stringify(scores.slice(0, 10)));
        } catch (error) {
                    console.log("Could not save high scores");
        }
    
        showScores();
        }
    
    
    // part 14 - running the game
    
function gameLoop(time) {
        if (!running) return;
    
        let dt = Math.min((time - lastTime) / 1000, 0.05);
        lastTime = time;
    
        movePlayer(dt);
        updateBullets(dt);
        updateEnemies(dt);
        updatePowerups();
        updateInfo();
        drawGame();
    
        if (player.health <= 0) {
                    endGame();
                        return;
        }
    
        if (enemies.length === 0) {
                    nextLevelTimer += dt;
                        message.textContent = "Wave cleared! Next wave incoming...";
                    
                            if (nextLevelTimer >= 2) {
                                            level++;
                                                        nextLevelTimer = 0;
                                                                    makeLevel();
                                                                                message.textContent = "Survive the wave!";
                                                                                            updateInfo();
                            }
        }

            requestAnimationFrame(gameLoop);
}

showScores();
                            
        


                

            