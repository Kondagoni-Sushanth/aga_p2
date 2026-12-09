export interface CharacterInfo {
  id: string;
  name: string;
  emoji: string;
}

export interface CharacterCategory {
  id: string;
  label: string;
  characters: CharacterInfo[];
}

export const CHARACTER_CATEGORIES: CharacterCategory[] = [
  {
    id: 'animals',
    label: 'Animals',
    characters: [
      { id: 'monkey', name: 'Monkey', emoji: '🐵' },
      { id: 'elephant', name: 'Elephant', emoji: '🐘' },
      { id: 'cat', name: 'Cat', emoji: '🐱' },
      { id: 'puppy', name: 'Puppy', emoji: '🐶' },
      { id: 'panda', name: 'Panda', emoji: '🐼' },
      { id: 'lion', name: 'Lion', emoji: '🦁' },
      { id: 'bunny', name: 'Bunny', emoji: '🐰' },
    ],
  },
  {
    id: 'produce',
    label: 'Fruits & Veg',
    characters: [
      { id: 'tomato', name: 'Tomato', emoji: '🍅' },
      { id: 'strawberry', name: 'Strawberry', emoji: '🍓' },
      { id: 'pineapple', name: 'Pineapple', emoji: '🍍' },
      { id: 'broccoli', name: 'Broccoli', emoji: '🥦' },
      { id: 'orange', name: 'Orange', emoji: '🍊' },
      { id: 'avocado', name: 'Avocado', emoji: '🥑' },
    ],
  },
  {
    id: 'fantasy',
    label: 'Fantasy',
    characters: [
      { id: 'alien', name: 'Alien', emoji: '👽' },
      { id: 'dinosaur', name: 'Dinosaur', emoji: '🦖' },
      { id: 'monster', name: 'Monster', emoji: '👾' },
      { id: 'robot', name: 'Robot', emoji: '🤖' },
      { id: 'ghost', name: 'Ghost', emoji: '👻' },
      { id: 'dragon', name: 'Baby Dragon', emoji: '🐉' },
    ],
  },
];

export const ALL_CHARACTERS: CharacterInfo[] = CHARACTER_CATEGORIES.flatMap((c) => c.characters);

export function getCharacter(id: string): CharacterInfo {
  return ALL_CHARACTERS.find((c) => c.id === id) ?? ALL_CHARACTERS[0];
}

export const HERO_CHARACTERS = ['elephant', 'panda', 'bunny'];

/** Shared tiny character card used in every selector across the app. */
export function CharacterChip({ character, active, onClick }: {
  character: CharacterInfo;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      className={'chip' + (active ? ' chip-active' : '')}
      onClick={onClick}
      aria-pressed={active}
      title={character.name}
    >
      <span className="chip-emoji">{character.emoji}</span>
      <span className="chip-name">{character.name}</span>
    </button>
  );
}
