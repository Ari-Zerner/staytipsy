interface WarningListProps {
  warnings: string[];
}

export function WarningList({ warnings }: WarningListProps) {
  if (!warnings.length) {
    return null;
  }

  return (
    <section className="panel warning-panel">
      <p className="eyebrow">Heads up</p>
      <ul>
        {warnings.map((warning) => (
          <li key={warning}>{warning}</li>
        ))}
      </ul>
    </section>
  );
}
