import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Team = {
  name?: string;
  mascot?: string;
  members?: string[];
};

export default function Teams() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getJson<{ teams: Team[] }>('/api/teams')
      .then((data) => setTeams(data.teams))
      .catch((requestError: unknown) => setError(requestError instanceof Error ? requestError.message : 'Request failed'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <CapabilityCard
      title="Teams"
      description="Manage teams and members."
      loading={loading}
      empty={teams.length === 0}
      emptyText="No teams"
      error={error}
    >
      <ul>
        {teams.map((team, index) => (
          <li key={index}>
            {team.name ?? 'Team'}{team.mascot ? ` - ${team.mascot}` : ''}
            {team.members?.length ? ` (${team.members.length} member${team.members.length === 1 ? '' : 's'})` : ''}
          </li>
        ))}
      </ul>
    </CapabilityCard>
  );
}
