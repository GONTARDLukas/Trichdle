var fileLength = -1;

self.onmessage = (event) => {
    const { words } = event.data;
    fileLength=words.length
    getMaximumEntropy(words)
};
const remaining = new Int8Array(26);
const wordLength=5;

function getPattern(wordGuessed, wordToGuess){
    var finalPattern = Array(wordGuessed.length).fill(0);
    remaining.fill(0)
    for (let i = 0; i < 5; i++) {
        remaining[wordToGuess[i]]++;
    }
    for(var i=0; i<wordLength; i++){
        const letterGuessed = wordGuessed[i]
        const letterToGuess = wordToGuess[i]

        if(letterGuessed==letterToGuess){
            finalPattern[i]=2
            remaining[letterGuessed]--;
        } 
    }
    for(var i=0; i<wordLength; i++){
        const letterGuessed = wordGuessed[i];
        if(finalPattern[i]==0 && remaining[letterGuessed]>0){
            remaining[letterGuessed]--;
            finalPattern[i]=1
        }
    }
    return finalPattern[0]
    + finalPattern[1] * 3
    + finalPattern[2] * 9
    + finalPattern[3] * 27
    + finalPattern[4] * 81 // base 3
}
console.log("Pattern : ",getPattern("aacad", "bakda"))
function countPatterns(guesse, answers) {
    var patterns = new Uint16Array(243);
    for(answer of answers){
        const pattern =  getPattern(guesse, answer)
        patterns[pattern]++;
    }
    patterns = patterns.filter(x => x!==0)
    return patterns;
}
function encodeLettersToNumbers(letterArray){
    console.log(letterArray)
    const encodedWords = letterArray.map(word =>
        Uint8Array.from(word, c => c.charCodeAt(0) - 97)
    );
    return encodedWords;
}
function decodeWord(numbers) {
    return String.fromCharCode(
        ...numbers.map(n => n + 97)
    );
}
function getMaximumEntropy(wordSet){
    var maxEntropy=0;
    var word=""; 
    var bestOpeners=[]
    wordSet = encodeLettersToNumbers(wordSet)
    for(var guesse of wordSet){
        const entropy=getEntropyPattern(countPatterns(guesse, wordSet));
        if(entropy>maxEntropy){
            word=decodeWord(guesse);
            maxEntropy=entropy
            console.log("NEW MAX ENTROPY : "+maxEntropy+" | "+word)
            bestOpeners.unshift([word, entropy.toFixed(2)]);
            self.postMessage([word, entropy]); 
        }
        //wordSet.splice(0, 1, guesse)

    }
    return bestOpeners;
}
function getEntropyPattern(patternsNumber){
    var E = 0;
    for(var number of patternsNumber){
        const probability=number/fileLength;
        const bit=Math.log2(1/probability);
        //console.log(number,probability, bit,patternsNumber)
        E+=probability*bit
    }
    //console.log(E)
    return E;
}
