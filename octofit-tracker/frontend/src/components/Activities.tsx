import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Activity = {
  type?: string;
  minutes?: number;
  points?: number;
};

export default function Activities() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getJson<{ activities: Activity[] }>('/api/activities')
      .then((data) => setActivities(data.activities))
      .catch((requestError: unknown) => setError(requestError instanceof Error ? requestError.message : 'Request failed'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <CapabilityCard
      title="Activities"
      description="Track student activity minutes and points."
      loading={loading}
      empty={activities.length === 0}
      emptyText="No activities"
      error={error}
    >
      <ul>
        {activities.map((activity, index) => (
          <li key={index}>
            {activity.type ?? 'Activity'}{activity.minutes ? ` - ${activity.minutes} minutes` : ''}
            {activity.points ? ` - ${activity.points} points` : ''}
          </li>
        ))}
      </ul>
    </CapabilityCard>
  );
}
