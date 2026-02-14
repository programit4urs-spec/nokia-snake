window.onload = function(){

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const box = 15;
const rows = canvas.width / box;

let snake, direction, food, score, game;
let speed = 132;

const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playTone(freq, duration, volume=0.1){
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type="square";
  osc.frequency.value=freq;
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  gain.gain.setValueAtTime(volume, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime+duration);
  osc.start();
  osc.stop(audioCtx.currentTime+duration);
}

function playMove(){ playTone(250,0.015,0.08); }
function playEat(){ playTone(800,0.08,0.15); vibrate(50); }
function playGameOver(){
  playTone(400,0.2,0.2);
  setTimeout(()=>playTone(250,0.3,0.2),200);
  vibrate([200,100,200]);
}

function playNokiaTune(){
  const melody=[659,587,369,415,554,493,293,329];
  melody.forEach((n,i)=>{
    setTimeout(()=>playTone(n,0.18,0.15), i*220);
  });
}

function vibrate(p){
  if(navigator.vibrate) navigator.vibrate(p);
}

window.startGame=function(){
  document.getElementById("overlay").classList.add("hidden");
  document.getElementById("gameOver").classList.add("hidden");
  init();
  playNokiaTune();
  vibrate(100);
}

window.setDirection=function(dir){
  if(dir==="LEFT" && direction!=="RIGHT") direction="LEFT";
  if(dir==="UP" && direction!=="DOWN") direction="UP";
  if(dir==="RIGHT" && direction!=="LEFT") direction="RIGHT";
  if(dir==="DOWN" && direction!=="UP") direction="DOWN";
  vibrate(20);
}

document.addEventListener("keydown",function(e){
  if(e.key==="ArrowLeft") setDirection("LEFT");
  if(e.key==="ArrowUp") setDirection("UP");
  if(e.key==="ArrowRight") setDirection("RIGHT");
  if(e.key==="ArrowDown") setDirection("DOWN");
});

function init(){
  snake=[{x:10,y:10}];
  direction="RIGHT";
  food=randomFood();
  score=0;
  clearInterval(game);
  game=setInterval(draw,speed);
}

function randomFood(){
  return {
    x:Math.floor(Math.random()*rows),
    y:Math.floor(Math.random()*rows)
  };
}

function draw(){

  ctx.fillStyle="#8bac0f";
  ctx.fillRect(0,0,canvas.width,canvas.height);

  let headX=snake[0].x;
  let headY=snake[0].y;

  if(direction==="LEFT") headX--;
  if(direction==="RIGHT") headX++;
  if(direction==="UP") headY--;
  if(direction==="DOWN") headY++;

  let newHead={x:headX,y:headY};

  if(headX<0||headY<0||headX>=rows||headY>=rows){
    gameOver(); return;
  }

  if(!(headX===food.x && headY===food.y)){
    snake.pop();
  }

  if(collision(headX,headY)){
    gameOver(); return;
  }

  snake.unshift(newHead);
  playMove();

  if(headX===food.x && headY===food.y){
    score++;
    playEat();
    food=randomFood();
  }

  ctx.fillStyle="#0f380f";
  ctx.fillRect(food.x*box,food.y*box,box,box);

  snake.forEach((s,i)=>{
    ctx.fillStyle=i===0?"#0f380f":"#306230";
    ctx.fillRect(s.x*box,s.y*box,box,box);
  });

  ctx.fillStyle="#0f380f";
  ctx.font="14px monospace";
  ctx.fillText("Score: "+score,5,15);
}

function collision(x,y){
  return snake.some(s=>s.x===x&&s.y===y);
}

function gameOver(){
  clearInterval(game);
  playGameOver();
  document.getElementById("finalScore").innerText="Score: "+score;
  document.getElementById("gameOver").classList.remove("hidden");
}

};