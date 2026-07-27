wordLength=5;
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
var guesses = []
var letterColor = {};

var word = ""
var error = "";
var file = fetch("./data/liste.de.mots.francais.frgut.txt")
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
    console.log(wordLength);
    console.log(lines)
    file=lines;
    drawProbableWord(10,lines);

})
for(var i=0;i<wordLength; i++){
    caseColor.push(0);
}
for(var i=0;i<maxGuesses; i++){
    gridState.push([...caseColor]);
}
canvas.addEventListener("click", (e) => {
    var x = e.pageX-canvas.clientLeft - canvas.offsetLeft,
        y = e.pageY-canvas.clientTop - canvas.offsetTop;
    if(y>=guesses.length*(spaceBetweenGuesses+letterCaseSize)+80 && y<=guesses.length*(spaceBetweenGuesses+letterCaseSize)+letterCaseSize+80){
        const caseIndex = wordLength-1-(-((x-canvas.width/2)/(letterCaseSize+spacing)-1)<0?-1:-((x-canvas.width/2)/(letterCaseSize+spacing)-1) | 0)
        console.log(caseIndex+" "+wordLength)
        if(caseIndex>=0 && caseIndex<wordLength){
            if(word.length>=caseIndex){
                if(letterColor[word.charAt(caseIndex)] && letterColor[word.charAt(caseIndex)].length>1){
                    letterColor[word.charAt(caseIndex)]=0
                } else if(letterColor[word.charAt(caseIndex)] && letterColor[word.charAt(caseIndex)]==1) {
                    letterColor[word.charAt(caseIndex)]=[2, caseIndex]
                } else {
                    letterColor[word.charAt(caseIndex)]=1;
                }
                console.log("addiing in dict ",letterColor)
            }
            clearCanvas();
            drawGrid(guesses.length, word, "grey");
            drawGuesses();   
            writeWord(word,guesses.length);
            drawProbableWord(10,file)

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
            guesses.push(word);
            word="";
        } else {

        }
        
    }
    
    word=word.toUpperCase();
    clearCanvas();
    drawGrid(guesses.length, word, "grey");
    drawGuesses();
    writeWord(word,guesses.length);
    drawProbableWord(10,file)
})
function searchOpener(wordList){
    for(var indexWord=0; indexWord<wordList.length; indexWord++){

    }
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
            if(letterColor[ currentWord.charAt(i)].length>1 && letterColor[ currentWord.charAt(i)][1]==i){
                ctx.fillStyle = colors[letterColor[currentWord.charAt(i)][0]]
                console.log("green")
            } else {
                console.log("orange")
                ctx.fillStyle = colors[letterColor[currentWord.charAt(i)]]
            
            }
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
function drawProbableWord(max, wordList){
    ctx.beginPath();
    ctx.font = "40px Arial";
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



