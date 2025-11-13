//dice rolling utility for dnd gameplay
//generates random number for a single die roll
export const rollSingleDie = (dieSize) => {
  return Math.floor(Math.random() * dieSize) + 1;
};

//rolls multiple dice and returns individual rolls plus total
export const rollDice = (dieSize, diceAmount = 1) => {
  //validate die type is a standard dnd die
  if (![4, 6, 8, 10, 12, 20, 100].includes(dieSize)) {
    throw new Error('Invalid die type. Must be d4, d6, d8, d10, d12, d20, or d100');
  }

  if (diceAmount < 1 || diceAmount > 100) {
    throw new Error('Dice amount must be between 1 and 100');
  }

  //array.from creates array and maps each element to a die roll
  const rolls = Array.from({ length: diceAmount }, () => rollSingleDie(dieSize));
  const total = rolls.reduce((sum, roll) => sum + roll, 0);

  return {
    dieType: `d${dieSize}`,
    diceAmount: diceAmount,
    rolls: rolls,
    total: total
  };
};
