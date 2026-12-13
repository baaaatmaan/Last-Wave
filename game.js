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
        console.log("Sound isn't available"):;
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
    let 
    }
}
