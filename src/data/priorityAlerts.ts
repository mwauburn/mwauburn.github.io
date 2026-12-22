import type { Project } from '../types';

export const priorityAlerts = {
  id: 'priority-alerts',
  index: '05',
  name: 'Notify - Notification Alert',
  category: 'MOBILE APP' as const,
  quarter: 'Q4 2026',
  tagline: 'Get alerts for urgent messages and turn a notification into a follow-up reminder.',
  description: 'Choose which Android apps and conversations to watch. With Keywords Only enabled, a message like “Urgent, please call” can trigger an alert while routine messages stay in your searchable history. If you’re busy, set a reminder straight from the notification history.',
  tags: ['React Native', 'Kotlin', 'Rust', 'TypeScript', 'Expo', 'SQLite'],
  features: [
    'Watch selected apps or narrow alerts to specific conversations.',
    'Match whole words and phrases in notification titles and messages.',
    'Switch between All Messages, Keywords Only, and History Only.',
    'Search recent notifications by app, title, or message on your phone.',
    'Save a task for later or schedule a reminder with a sound of your choice.',
    'Snooze a reminder for five minutes or mark it done.'
  ],
  metrics: [
    { value: '3', label: 'Alert modes' },
    { value: '25', label: 'Keyword limit' },
    { value: '7 days', label: 'History window' },
    { value: '2,000', label: 'History entry limit' }
  ],
  accentColor: 'blue-500',
  image: 'from-[#063d78] to-[#031427]',
  links: {}
} satisfies Project;

export const priorityScreenshots = [
  { src: '/screens/priority-alerts-home.jpg', title: 'Monitoring and watched apps' },
  { src: '/screens/priority-alerts-follow-up.jpg', title: 'Follow-up reminders' },
  { src: '/screens/priority-alerts-settings.jpg', title: 'Alert settings' },
  { src: '/screens/priority-alerts-history.jpg', title: 'Notification history' }
];
