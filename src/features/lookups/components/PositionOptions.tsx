import { useLabels } from '../queries';

/** The options of a position select, in enum order: code and server-localized name ("ST · Santrfor"). */
export function PositionOptions() {
  const labels = useLabels();
  return (
    <>
      {labels.positions.map((position) => (
        <option key={position.value} value={position.value}>
          {position.code} · {position.displayName}
        </option>
      ))}
    </>
  );
}
