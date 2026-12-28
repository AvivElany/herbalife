import '../DataTable/DataTable.css'

interface Entry {
  id: string
  at: string
  actorEmail: string
  action: string
  targetEmail: string
}

const ACTIONS: Record<string, string> = { 'user.remove': 'הסרת משתמש', 'user.reset_password': 'איפוס סיסמה' }

export function AuditTable({ entries }: { entries: Entry[] }) {
  return (
    <table>
      <thead>
        <tr>
          <th>מתי (UTC)</th>
          <th>מי</th>
          <th>פעולה</th>
          <th>על מי</th>
        </tr>
      </thead>
      <tbody>
        {entries.map((entry) => (
          <tr key={entry.id}>
            <td dir="ltr">{entry.at.slice(0, 16).replace('T', ' ')}</td>
            <td dir="ltr">{entry.actorEmail}</td>
            <td>{ACTIONS[entry.action] ?? entry.action}</td>
            <td dir="ltr">{entry.targetEmail}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
