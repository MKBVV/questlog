//fantasy name generation utility using fantasy name generator library
import { nameByRace } from 'fantasy-name-generator';

//maps our race names to library race names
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

//generates single fantasy name for given race and gender
export const generateFantasyName = (race, gender = 'neutral') => {
  //check if race is valid
  const mappedRace = raceMapping[race];
  if (!mappedRace) {
    throw new Error('Invalid race');
  }

  //pick random gender if neutral
  let selectedGender = gender.toLowerCase();
  if (selectedGender === 'neutral') {
    selectedGender = Math.random() < 0.5 ? 'male' : 'female';
  }

  //some races need gender some dont
  const needsGender = ['human', 'elf', 'dwarf', 'halfling', 'gnome', 'highelf'];
  const useGender = needsGender.includes(mappedRace);

  //generate first and last name
  const firstNameOptions = useGender ? { gender: selectedGender } : {};
  const firstName = nameByRace(mappedRace, firstNameOptions);

  const lastNameOptions = useGender ? { gender: selectedGender, surname: true } : { surname: true };
  const lastName = nameByRace(mappedRace, lastNameOptions);

  return {
    firstName: firstName,
    lastName: lastName,
    fullName: `${firstName} ${lastName}`
  };
};

//returns list of all available races
export const getAvailableRaces = () => {
  return Object.keys(raceMapping);
};

//generates multiple names
export const generateMultipleNames = (race, gender = 'neutral', count = 5) => {
  if (count < 1 || count > 20) {
    throw new Error('Count must be between 1 and 20');
  }

  const names = [];
  for (let i = 0; i < count; i++) {
    names.push(generateFantasyName(race, gender));
  }

  return names;
};
