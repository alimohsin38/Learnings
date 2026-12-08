const nestedArray = [1, [2, [3, [4, [5]]]]];

console.log(arr.flat(Infinity))

OR

function flattenArray(arr) {
  let result = [];

  for (let item of arr) {
    if (Array.isArray(item)) {
      result = result.concat(flattenArray(item)); // Recursive call
    } else {
      result.push(item);
    }
  }

  return result;
}

console.log(flattenArray(nestedArray));






const str = "Mohsin Ali"
const arrColor = ['red', 'green', 'blue', 'red', 'yellow', 'green'];
const arrNum = [1, 2, 3, 4, 5, 1, 2, 3];

//this will work on both string and array and number

const frequency = {}

for(const char of str){
    if(char === " ") continue;
    frequency[char] = (frequency[char] || 0) + 1;
}

console.log(frequency);