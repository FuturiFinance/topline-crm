const stageColors = {
  '1 Initial Contact': 'gray',
  '2 Consideration': 'blue',
  '3 Proposal Presented': 'yellow',
  '4 Contract Expected': 'purple',
  'Closed-Won': 'green',
  'Closed-Lost': 'red',
};

const activityColors = {
  'Call': 'blue',
  'Email': 'cyan',
  'Meeting': 'purple',
  'Note': 'gray',
  'Demo': 'green',
  'Follow-up': 'yellow',
};

export default function Badge({ children, variant = 'default', type }) {
  let color = variant;

  if (type === 'stage' && stageColors[children]) {
    color = stageColors[children];
  } else if (type === 'activity' && activityColors[children]) {
    color = activityColors[children];
  }

  return (
    <span className={`badge badge-${color}`}>
      {children}
    </span>
  );
}
