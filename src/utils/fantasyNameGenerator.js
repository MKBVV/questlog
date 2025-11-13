import { nameByRace } from 'fantasy-name-generator';
import { RACES } from './constants.js';

const raceMapping = {
  Human: 'human',
  Elf: 'elf',
  Dwarf: 'dwarf',
  Halfling: 'halfling',
  Dragonborn: 'dragon',
  Gnome: 'gnome',
  'Half-Elf': 'highelf',
  'Half-Orc': 'orc',
  Tiefling: 'demon'
};

const validateRaceMapping = () => {
  const missingRaces = RACES.filter((race) => !raceMapping[race]);
  if (missingRaces.length > 0) {
    throw new Error(
      `Race mapping is missing the following races: ${missingRaces.join(', ')}. ` +
        `Please update raceMapping in fantasyNameGenerator.js`
    );
  }
};

validateRaceMapping();

const parseName = (fullName) => {
  if (!fullName || typeof fullName !== 'string') {
    const randomName = 'Unknown' + Math.floor(Math.random() * 1000);
    return {
      firstName: randomName,
      lastName: '',
      fullName: randomName
    };
  }

  const parts = fullName.trim().split(' ');

  if (parts.length === 1) {
    return {
      firstName: parts[0],
      lastName: '',
      fullName: parts[0]
    };
  }

  const firstName = parts[0];
  const lastName = parts.slice(1).join(' ');

  return {
    firstName,
    lastName,
    fullName
  };
};

export const generateFantasyName = (race, gender = 'neutral') => {
  if (!raceMapping[race]) {
    throw new Error(
      `Invalid race: ${race}. Valid races are: ${Object.keys(raceMapping).join(', ')}`
    );
  }

  let selectedGender = gender.toLowerCase();
  if (selectedGender === 'neutral') {
    selectedGender = Math.random() < 0.5 ? 'male' : 'female';
  }

  if (!['male', 'female'].includes(selectedGender)) {
    throw new Error(`Invalid gender: ${gender}. Valid genders are: male, female, neutral`);
  }

  const mappedRace = raceMapping[race];

  const requiresGender = ['human', 'elf', 'dwarf', 'halfling', 'gnome', 'highelf'];

  const firstNameOptions = requiresGender.includes(mappedRace) ? { gender: selectedGender } : {};
  const firstName = nameByRace(mappedRace, firstNameOptions);

  const lastNameOptions = requiresGender.includes(mappedRace)
    ? { gender: selectedGender, surname: true }
    : { surname: true };
  const lastName = nameByRace(mappedRace, lastNameOptions);

  const fullName = `${firstName} ${lastName}`;

  return {
    firstName: String(firstName),
    lastName: String(lastName),
    fullName: fullName
  };
};

export const getAvailableRaces = () => {
  return Object.keys(raceMapping);
};

export const generateMultipleNames = (race, gender = 'neutral', count = 5) => {
  if (count < 1 || count > 20) {
    throw new Error('Count must be between 1 and 20');
  }

  const names = [];
  const usedNames = new Set();
  let attempts = 0;
  const maxAttempts = count * 10;

  while (names.length < count && attempts < maxAttempts) {
    const name = generateFantasyName(race, gender);

    if (!usedNames.has(name.fullName)) {
      usedNames.add(name.fullName);
      names.push(name);
    }

    attempts++;
  }

  if (names.length < count) {
    const remaining = count - names.length;
    for (let i = 0; i < remaining; i++) {
      names.push(generateFantasyName(race, gender));
    }
  }

  return names;
};
