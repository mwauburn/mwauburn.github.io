import type { Project } from '../types';

export const bluetoothChat = {
  id: 'bluetooth-chat',
  index: '04',
  name: 'Bluetooth Chat - Offline Chat',
  category: 'MOBILE APP' as const,
  quarter: 'Q4 2026',
  tagline: 'Chat with people nearby and share photos and voice notes over Bluetooth, even without internet access.',
  description: 'Choose a display name, find a nearby phone, and accept a chat request. Two people can talk directly, or one phone can host a group and relay messages while everyone is connected. Each phone keeps its own conversation history and media.',
  tags: ['Flutter', 'Dart', 'Bluetooth LE', 'Kotlin', 'Cloud Firestore'],
  features: [
    'Find nearby chats with a Bluetooth scan or connect to a paired Android phone.',
    'Accept requests for a one-to-one chat or host a group with up to six guests, depending on the devices.',
    'See when messages are delivered and read. Retry a failed send after reconnecting.',
    'Preview a photo from the camera or gallery before sending a compressed copy.',
    'Record and review a voice note or share an MP3 or M4A clip.',
    'Reopen conversations offline and delete individual chats from your phone.'
  ],
  metrics: [
    { value: '6', label: 'Guest limit per host' },
    { value: '30 sec', label: 'Voice note limit' },
    { value: '192 KiB', label: 'Audio file limit' },
    { value: '20 KiB', label: 'Photo transfer limit' }
  ],
  accentColor: 'sky-500',
  image: 'from-[#0c354d] to-[#071521]',
  links: {}
} satisfies Project;

export const bluetoothScreenshots = [
  { src: '/screens/bluetooth-nearby.webp', title: 'Scanning for nearby chats' },
  { src: '/screens/bluetooth-chat.webp', title: 'Conversation and message receipts' },
  { src: '/screens/bluetooth-media.webp', title: 'Sharing photos, audio, and voice notes' },
  { src: '/screens/bluetooth-request.webp', title: 'Incoming chat request' },
  { src: '/screens/bluetooth-group.webp', title: 'Creating a group' }
];
