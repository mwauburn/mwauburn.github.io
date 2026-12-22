import { priorityAlerts as project, priorityScreenshots } from '../data/priorityAlerts';
import AppDetailTemplate from './AppDetailTemplate';

const privacyHref = '/privacy/priority-alerts-privacy-policy.html';

export default function PriorityAlertsDetail(props: {
  setCurrentPage: (page: 'projects') => void;
  setActiveSection: (section: string) => void;
}) {
  return (
    <AppDetailTemplate
      {...props}
      name={project.name}
      description={project.tagline}
      overview={project.description}
      appIcon={<img src="/app-icons/priority-alerts.png" alt="" className="h-full w-full rounded-2xl" />}
      theme="indigo"
      actions={[{ label: 'Privacy Policy', icon: 'privacy', href: privacyHref }]}
      privacyHref={privacyHref}
      privacyText="See what notification access allows and how to clear history and reminders."
      specs={[
        ['TYPE', 'Notification manager'],
        ['PLATFORM', 'Android 8.0+'],
        ['VERSION', '1.0.0'],
        ['ROLE', 'Creator & Lead Dev']
      ]}
      features={project.features}
      tech={project.tags.map(name => ({ name }))}
      stats={project.metrics}
      screenshots={priorityScreenshots}
    />
  );
}
