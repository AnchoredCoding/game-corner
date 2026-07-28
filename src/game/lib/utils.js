export function shuffleArray(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
    	[arr[i], arr[j]] = [arr[j], arr[i]];
    }   
    return arr;   
}

export function exhaustiveGuard(_value) {
    throw new Error('Error! Reached forbidden guard function with unexpected value: ' + JSON.stringify(_value));
}