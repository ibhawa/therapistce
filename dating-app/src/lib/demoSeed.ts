import { Profile } from '../types';
import { encodeGeohash } from './geohash';
import { generateAvatar } from './avatar';

// Base point (San Francisco) with mock profiles scattered within ~45 miles.
const BASE_LAT = 37.7749;
const BASE_LNG = -122.4194;

interface SeedInput {
  name: string;
  age: number;
  gender: Profile['gender'];
  preference: Profile['preference'];
  bio: string;
  offsetMiles: [number, number]; // [north/south, east/west]
}

const SEED_INPUTS: SeedInput[] = [
  { name: 'Maya Chen', age: 27, gender: 'woman', preference: 'men', bio: 'Ceramicist and dumpling enthusiast. Ask me about my kiln.', offsetMiles: [3, -2] },
  { name: 'Jordan Reyes', age: 30, gender: 'man', preference: 'women', bio: 'Trail runs on Saturdays, tacos every day. Dog dad to Miso.', offsetMiles: [-5, 4] },
  { name: 'Sam Okafor', age: 24, gender: 'nonbinary', preference: 'everyone', bio: 'Synth-pop DJ, plant parent, chronic over-orderer at dim sum.', offsetMiles: [8, -6] },
  { name: 'Priya Nair', age: 29, gender: 'woman', preference: 'everyone', bio: 'Product designer by day, amateur boulderer by evening.', offsetMiles: [-2, -9] },
  { name: 'Leo Marchetti', age: 33, gender: 'man', preference: 'women', bio: 'Espresso snob. Will debate you on the best bridge in the city.', offsetMiles: [12, 3] },
  { name: 'Amara Johnson', age: 26, gender: 'woman', preference: 'men', bio: 'Half-marathon in training, full-time dessert critic.', offsetMiles: [-10, -4] },
  { name: 'Kai Anderson', age: 31, gender: 'nonbinary', preference: 'everyone', bio: 'Vintage synths, thrifted jackets, terrible karaoke.', offsetMiles: [6, 10] },
  { name: 'Diego Torres', age: 28, gender: 'man', preference: 'everyone', bio: 'Weekend surfer, weekday spreadsheet wizard.', offsetMiles: [-14, 7] },
  { name: 'Nina Petrov', age: 25, gender: 'woman', preference: 'women', bio: 'Bookshop regular. Currently rereading everything by Ishiguro.', offsetMiles: [4, -14] },
  { name: 'Ethan Brooks', age: 35, gender: 'man', preference: 'women', bio: 'Building a sailboat in the garage. It has been four years.', offsetMiles: [-7, -11] },
  { name: 'Zara Ahmed', age: 23, gender: 'woman', preference: 'everyone', bio: 'Street photography, oat milk lattes, chronic museum-goer.', offsetMiles: [15, -3] },
  { name: 'Owen Park', age: 32, gender: 'man', preference: 'men', bio: 'Climbing gym regular, cooking show addict.', offsetMiles: [-3, 13] },
];

function offsetToLatLng(offsetMiles: [number, number]) {
  const [north, east] = offsetMiles;
  const lat = BASE_LAT + north / 69; // ~69 miles per degree latitude
  const milesPerDegreeLng = 69 * Math.cos((BASE_LAT * Math.PI) / 180);
  const lng = BASE_LNG + east / milesPerDegreeLng;
  return { lat, lng };
}

export function buildSeedProfiles(): Profile[] {
  const now = new Date();
  return SEED_INPUTS.map((seed, idx) => {
    const { lat, lng } = offsetToLatLng(seed.offsetMiles);
    const birthYear = now.getFullYear() - seed.age;
    const id = `demo-${idx + 1}`;
    return {
      id,
      fullName: seed.name,
      birthdate: `${birthYear}-06-15`,
      gender: seed.gender,
      preference: seed.preference,
      bio: seed.bio,
      photos: [
        generateAvatar(`${id}-1`, seed.name),
        generateAvatar(`${id}-2`, seed.name),
        generateAvatar(`${id}-3`, seed.name),
        generateAvatar(`${id}-4`, seed.name),
      ],
      lat,
      lng,
      geohash: encodeGeohash(lat, lng, 7),
      isPremium: idx % 5 === 0,
      premiumUntil: null,
      createdAt: now.toISOString(),
    };
  });
}
