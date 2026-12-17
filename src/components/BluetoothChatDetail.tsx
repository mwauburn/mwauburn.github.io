import { bluetoothChat as project, bluetoothScreenshots } from '../data/bluetoothChat';
import AppDetailTemplate from './AppDetailTemplate';

const privacyHref = '/privacy/bluetooth-chat-privacy-policy.html';

export default function BluetoothChatDetail(props: {
  setCurrentPage: (page: 'projects') => void;
  setActiveSection: (section: string) => void;
}) {
  return (
    <AppDetailTemplate
      {...props}
      name={project.name}
      description={project.tagline}
      overview={project.description}
      appIcon={<img src="/app-icons/bluetooth-chat.jpg" alt="" className="h-full w-full rounded-2xl" />}
      theme="indigo"
      actions={[{ label: 'Privacy Policy', icon: 'privacy', href: privacyHref }]}
      privacyHref={privacyHref}
      privacyText="See what nearby phones receive, what stays on your device, and how to delete a chat."
      specs={[
        ['TYPE', 'Offline messenger'],
        ['PLATFORM', 'Android test build'],
        ['BUILD', '1.0.0 · December 2026'],
        ['ROLE', 'Creator & Lead Dev']
      ]}
      features={project.features}
      tech={[
        { name: 'Flutter' },
        { name: 'Dart' },
        { name: 'Bluetooth LE' },
        { name: 'Kotlin' },
        { name: 'Cloud Firestore' }
      ]}
      stats={project.metrics}
      screenshots={bluetoothScreenshots}
    />
  );
}
