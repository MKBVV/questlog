export const rollSingleDie = (dieSize) => {
  return Math.floor(Math.random() * dieSize) + 1;
};

export const rollDice = (dieSize, count = 1) => {
  if (![4, 6, 8, 10, 12, 20, 100].includes(dieSize)) {
    throw new Error('Invalid die type. Must be d4, d6, d8, d10, d12, d20, or d100');
  }

  if (count < 1 || count > 100) {
    throw new Error('Count must be between 1 and 100');
  }

  const rolls = Array.from({ length: count }, () => rollSingleDie(dieSize));
  const total = rolls.reduce((sum, roll) => sum + roll, 0);

  return {
    dieType: `d${dieSize}`,
    count: count,
    rolls: rolls,
    total: total
  };
};
