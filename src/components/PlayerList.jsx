import palApi from '../services/palworldApi';

export default function PlayerList({ players, onActionComplete }) {
    const handleKick = async (userid) => {
        if (!confirm('Are you sure you want to kick this player?')) return;
        try {
            await palApi.kickPlayer(userid);
            alert('Player kicked.');
            onActionComplete();
        } catch (err) {
            alert('Failed to kick player.');
            console.error(err);
        }
    };

    const handleBan = async (userid) => {
        if (!confirm('Are you sure you want to BAN this player?')) return;
        try {
            await palApi.banPlayer(userid);
            alert('Player banned.');
            onActionComplete();
        } catch (err) {
            alert('Failed to ban player.');
            console.error(err);
        }
    };

    return (
        <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2>Players Online</h2>
                <span className="metric-value" style={{ fontSize: '1.5em' }}>{players.length}</span>
            </div>

            <div style={{ marginTop: '1rem', maxHeight: '400px', overflowY: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ textAlign: 'left', borderBottom: '1px solid #666' }}>
                            <th style={{ padding: '10px' }}>Name</th>
                            <th style={{ padding: '10px' }}>UID</th>
                            <th style={{ padding: '10px' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {players.map(p => (
                            <tr key={p.userId || p.playeruid} style={{ borderBottom: '1px solid #444' }}>
                                <td style={{ padding: '10px' }}>{p.name} <br /><small style={{ color: '#888' }}>Lvl {p.level}</small></td>
                                <td style={{ padding: '10px', fontFamily: 'monospace' }}>{p.userId || p.playeruid}</td>
                                <td style={{ padding: '10px' }}>
                                    <div style={{ display: 'flex', gap: '5px' }}>
                                        <button onClick={() => handleKick(p.userId || p.playeruid)} style={{ padding: '5px 10px', fontSize: '0.8em', background: '#f0ad4e' }}>Kick</button>
                                        <button onClick={() => handleBan(p.userId || p.playeruid)} className="btn-danger" style={{ padding: '5px 10px', fontSize: '0.8em' }}>Ban</button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {players.length === 0 && <p style={{ color: '#666', padding: '10px' }}>No players online</p>}
            </div>
        </div>
    );
}
