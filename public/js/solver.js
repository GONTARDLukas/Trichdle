const canvas = document.getElementById("canvas");
canvas.style.width="100vw";
canvas.style.height="100vh";

canvas.width = canvas.clientWidth;
canvas.height = canvas.clientHeight;
const ctx = canvas.getContext("2d");
const spacing = 10; 
const letterCaseSize = 64;
const spaceBetweenGuesses=20;
const maxGuesses=5;
const fontSize=32;
const gridState=[];
const caseColor=[]
const colors = {0:"white", 1:"orange", 2:"green"}
var bestOpeners = []
var guesses = []
wordLength=5;

var letterColor =  {}
var word = ""
var error = "";
var mostPossibleWords = []
var mostPossibleWordsSorted = []

var wordleData="";

var file = fetch("./data/valid-wordle-words.txt")
.then(r=>r.text())
.then(text => {
    lines = text
    .split(/\r?\n/)
    .map(s => s.trim())
    .map(s =>
        s.normalize("NFD").replace(/\p{Diacritic}/gu, "")
    )
    .filter(frenchWord => /^[a-zA-Z]+$/.test(frenchWord))
    .filter((frenchWord) => frenchWord.trim().length==wordLength);
    file=lines;
    wordleData=lines;
    fileLength=file.length;

    const worker = new Worker("/js/worker.js");

    worker.postMessage({
        words:file
    });
    
    worker.onmessage = (event) => {
        console.log(event.data, event)
        bestOpeners.push(event.data);
        bestOpeners.sort((a,b) => b[1]-a[1])
        clearCanvas();

        update()    
    };
    

    mostPossibleWords=[...file];


})
for(var i=0;i<wordLength; i++){
    caseColor.push(0);
}

console.log(letterColor)
for(var i=0;i<maxGuesses; i++){
    gridState.push([...caseColor]);
}
canvas.addEventListener("click", (e) => {
    var x = e.pageX-canvas.clientLeft - canvas.offsetLeft,
        y = e.pageY-canvas.clientTop - canvas.offsetTop;
    if(y>=guesses.length*(spaceBetweenGuesses+letterCaseSize)+80 && y<=guesses.length*(spaceBetweenGuesses+letterCaseSize)+letterCaseSize+80){
        const caseIndex = wordLength-1-(-((x-canvas.width/2)/(letterCaseSize+spacing)-1)<0?-1:-((x-canvas.width/2)/(letterCaseSize+spacing)-1) | 0)
        if(caseIndex>=0 && caseIndex<wordLength){
            if(word.length>=caseIndex){
                letter = word.charAt(caseIndex) // [letter] => {letterIndex => color}
                if(letterColor[letter]){
                    letterColor[letter][caseIndex]=((letterColor[letter][caseIndex]||0) + 1)%3

                } else {
                    letterColor[letter]={[caseIndex]:1};

                }
            }
            update();

        }
 
    }
}, false)
addEventListener("keydown", (event) => {

    if(event.key.length==1 && event.key.toUpperCase().charCodeAt(0)-64<=26 && event.key.toUpperCase().charCodeAt(0)-64>=0){
        if(word.length<wordLength) {
            word+=event.key;
        }
    } else if(event.key.toUpperCase()=="BACKSPACE"){
        if(word.length<=wordLength){
            word=word.split('').slice(0,word.length-1).join('');
        }
    } else if(event.key.toUpperCase()=="ENTER"){
        if(word.length!=wordLength){

        } else if(guesses.length<maxGuesses){
            for(var index=0; index<wordLength; index++){
                var letter = word[index]
                if(!letterColor[letter]){
                    console.log("testing ",letter)
                    letterColor[letter]={index:0}
                }
            }
            guesses.push(word);
            word="";
            

            drawBestOpeners
        } else {

        }
        actualiseMostProbableWords();
        update()    

        
    }

    word=word.toUpperCase();
    update();

})
function update(){
    clearCanvas();
    drawGrid(guesses.length, word, "grey");
    drawGuesses();
    writeWord(word,guesses.length);
    drawBestOpeners(10)
}

function clearCanvas(){
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}
function drawGrid(columnNumber, currentWord, colorRow) {
    ctx.lineWidth = 2; // épaisseur du trait
    ctx.strokeStyle = colorRow; // couleur du contour
    for(var i=0; i<wordLength; i++) {

        ctx.beginPath();

        ctx.fillStyle="white";
        

        if(currentWord.length>i && letterColor[ currentWord.charAt(i)]){
            ctx.fillStyle = colors[letterColor[currentWord.charAt(i)][i]]
        }
        ctx.roundRect(canvas.width/2 - (letterCaseSize*(wordLength-1-i) + spacing*(wordLength-1-i)), columnNumber*(spaceBetweenGuesses+letterCaseSize)+80, letterCaseSize, letterCaseSize,2);
        ctx.fill();
        ctx.stroke();
    }

}
function drawGuesses(){
    ctx.beginPath();

    for(var guessesNumber=0; guessesNumber<guesses.length; guessesNumber++) {
        drawGrid(guessesNumber, guesses[guessesNumber]??word , guessesNumber==guesses.length?"grey" :"black");
        writeWord(guesses[guessesNumber],guessesNumber);
    }
    ctx.stroke();

}
function writeWord(currentWord, column) { 
    for(var i=0; i<currentWord.length; i++){
        ctx.font = fontSize+"px Arial";
        ctx.fillStyle="black";
        var letter = currentWord.charAt(i);
        const metrics = ctx.measureText(letter);
        const letterHeight =
        metrics.actualBoundingBoxAscent +
        metrics.actualBoundingBoxDescent;
        ctx.fillText(letter,canvas.width/2-((wordLength-1)*letterCaseSize-letterCaseSize*i)+(spacing-1)*i - fontSize/2,column*(spaceBetweenGuesses+letterCaseSize)+letterHeight/2+letterCaseSize/2+80);
    }
}
function actualiseMostProbableWords(){
    for(var letter in letterColor){
        var data = letterColor[letter]
        for(var index in data){
            const color = data[index]
            console.log(color, index, letter)
            switch(color){
                case 0:
                    bestOpeners = bestOpeners.filter(word => !word[0].includes(letter.toLowerCase()))
                    break;
                case 1:
                    bestOpeners = bestOpeners.filter(word => word[0].includes(letter.toLowerCase()))
                    bestOpeners = bestOpeners.filter(word => word[0].charAt(index)!=letter.toLowerCase())

                    break;
                case 2:
                    bestOpeners = bestOpeners.filter(word => word[0].charAt(index)==letter.toLowerCase())

                    break;
            }
        }
    }
}
function drawBestOpeners(cap){
    ctx.beginPath();
    ctx.font = "25px Arial";
    ctx.fillStyle="black";
    ctx.fillText("Meilleures ouvertures",20,40);
    ctx.font = "20px Arial";

    ctx.fillText("Mots",20,100);
    ctx.fillText("Information gagnée",20*5+20,100);
    const metrics = ctx.measureText("Information gagnée");

    ctx.moveTo(20, 110); 
    ctx.lineTo(20*5+20+metrics.width, 110);
    var openerIndex=0
    while(openerIndex<cap && openerIndex<bestOpeners.length){
        var currentWord=bestOpeners[openerIndex]
        var word=currentWord[0]
        var entropy=currentWord[1].toFixed(2)
        var fontSize=20;
        ctx.font = fontSize+"px Arial";
        ctx.fillStyle="black";
        ctx.fillText(word,20,(fontSize+20)*openerIndex+140);
        ctx.fillText(entropy+" bits",20*5+20,(fontSize+20)*openerIndex+140);

        openerIndex++;
    }
    ctx.stroke();

}
function drawProbableWord(max, wordList){
    console.log("reload !")
    ctx.beginPath();
    ctx.font = "25px Arial";
    ctx.fillStyle="black";
    const metrics = ctx.measureText(currentWord);
    ctx.fillText("mots probables",canvas.width/2 + wordLength*letterCaseSize/2,40);

    for(var wordIndex=0; wordIndex<max; wordIndex++){
        var currentWord=wordList[wordIndex]
        var fontSize=20;
        ctx.font = fontSize+"px Arial";
        ctx.fillStyle="black";
        const metrics = ctx.measureText(currentWord);
        ctx.fillText(currentWord,canvas.width/2 + wordLength*letterCaseSize,(fontSize+20)*wordIndex+80);

    }
    ctx.stroke();

}
drawGrid(guesses.length, word, "grey");


