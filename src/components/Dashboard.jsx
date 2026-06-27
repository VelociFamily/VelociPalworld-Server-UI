import { useState, useEffect } from 'react';
import palApi from '../services/palworldApi';
import PlayerList from './PlayerList';
import ServerControls from './ServerControls';

export default function Dashboard() {
    const [info, setInfo] = useState(null);
    const [metrics, setMetrics] = useState(null);
    const [players, setPlayers] = useState([]);
    const [error, setError] = useState('');
    const [refreshInterval, setRefreshInterval] = useState(5000);
    const [lastUpdated, setLastUpdated] = useState(new Date());
    const [autoBroadcast, setAutoBroadcast] = useState(false);
    const [broadcastInterval, setBroadcastInterval] = useState(300000); // 5 minutes default
    const [lastBroadcast, setLastBroadcast] = useState(0);

    const fetchData = async () => {
        try {
            const [infoData, metricsData, playersData, systemData] = await Promise.all([
                palApi.getInfo(),
                palApi.getMetrics(),
                palApi.getPlayers(),
                palApi.getSystemStats().catch(() => null)
            ]);
            setInfo(infoData);
            setMetrics({
                ...metricsData,
                systemCpu: systemData ? systemData.cpu : null,
                systemMem: systemData ? systemData.memory : null
            });
            setPlayers(playersData.players || []);
            setError('');
            setLastUpdated(new Date());
        } catch (err) {
            console.error(err);
            setError('Failed to fetch server data. Is the server running?');
        }
    };

    useEffect(() => {
        // Auto Broadcast Logic
        if (autoBroadcast && metrics) {
            const now = Date.now();
            if (now - lastBroadcast >= broadcastInterval) {
                const cpu = metrics.systemCpu ? metrics.systemCpu.toFixed(1) : 'N/A';
                const mem = metrics.systemMem ? (metrics.systemMem.used / 1024 / 1024 / 1024).toFixed(1) : 'N/A';
                const fps = metrics.serverfps || 'N/A';
                const msg = `Server Stats - CPU: ${cpu}% | RAM: ${mem}GB | FPS: ${fps}`;

                palApi.announce(msg)
                    .then(() => console.log('Auto-broadcasted stats'))
                    .catch(err => console.error('Broadcast failed', err));

                setLastBroadcast(now);
            }
        }
    }, [metrics, autoBroadcast, broadcastInterval, lastBroadcast]);

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, refreshInterval);
        return () => clearInterval(interval);
    }, [refreshInterval]);

    const handleSave = async () => {
        try {
            await palApi.save();
            alert('World saved successfully!');
        } catch (err) {
            alert('Failed to save world:' + err.message);
        }
    };

    if (error) {
        return (
            <div className="card">
                <h2 style={{ color: 'red' }}>Connection Error</h2>
                <p>{error}</p>
                <button onClick={fetchData}>Retry Connection</button>
            </div>
        )
    }

    if (!info) return <div className="card">Loading Palworld Data...</div>;

    return (
        <div className="dashboard">
            <div className="controls-bar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', background: 'rgba(0,0,0,0.5)', padding: '10px', borderRadius: '8px' }}>
                <span>Last Updated: {lastUpdated.toLocaleTimeString()}</span>
                <div>
                    <label style={{ marginRight: '10px' }}>Refresh:</label>
                    <select
                        value={refreshInterval}
                        onChange={(e) => setRefreshInterval(Number(e.target.value))}
                        style={{ padding: '5px', borderRadius: '4px', background: '#333', color: 'white', border: '1px solid #555' }}
                    >
                        <option value={2000}>2s</option>
                        <option value={5000}>5s</option>
                        <option value={10000}>10s</option>
                        <option value={30000}>30s</option>
                        <option value={60000}>1m</option>
                    </select>
                </div>
            </div>

            <div className="grid">
                {/* Server Info */}
                <div className="card">
                    <h2>Server Info</h2>
                    <div className="metric-value" style={{ fontSize: '1.5em' }}>{info.servername || info.Name || 'Unknown Server'}</div>
                    <p style={{ color: '#ccc' }}>{info.Description || info.description}</p>
                    <p>Version: {info.version || info.Version}</p>
                    <div style={{ marginTop: '1rem' }}>
                        <button onClick={handleSave} style={{ width: '100%' }}>💾 Save World</button>
                    </div>
                </div>


                {/* System Metrics (Local) */}
                <div className="card">
                    <h2>System Resources</h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        <div>
                            <div className="metric-label">CPU Load</div>
                            <div className="metric-value">{metrics && metrics.systemCpu ? metrics.systemCpu.toFixed(1) : '--'}%</div>
                            <div style={{ width: '100%', height: '6px', background: '#333', borderRadius: '3px', marginTop: '5px' }}>
                                <div style={{ width: `${metrics && metrics.systemCpu ? metrics.systemCpu : 0}%`, height: '100%', background: 'var(--pal-yellow)', borderRadius: '3px', transition: 'width 0.5s' }}></div>
                            </div>
                        </div>
                        <div>
                            <div className="metric-label">Memory</div>
                            <div className="metric-value">{metrics && metrics.systemMem ? (metrics.systemMem.used / 1024 / 1024 / 1024).toFixed(1) : '--'} GB</div>
                            <small style={{ color: '#888' }}>of {metrics && metrics.systemMem ? (metrics.systemMem.total / 1024 / 1024 / 1024).toFixed(1) : '--'} GB</small>
                            <div style={{ width: '100%', height: '6px', background: '#333', borderRadius: '3px', marginTop: '5px' }}>
                                <div style={{ width: `${metrics && metrics.systemMem ? (metrics.systemMem.used / metrics.systemMem.total * 100) : 0}%`, height: '100%', background: 'var(--pal-blue)', borderRadius: '3px', transition: 'width 0.5s' }}></div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Game Metrics */}
                <div className="card">
                    <h2>Game Performance</h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <div className="metric-label">FPS</div>
                            <div className="metric-value">{metrics ? (metrics.serverfps || metrics.fps || '--') : '--'}</div>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <div className="metric-label">Frame Time</div>
                            <div className="metric-value">{metrics ? (Number(metrics.serverframetime).toFixed(3) || '--') : '--'} ms</div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid">
                {/* Player List (Full Width) */}
                <div style={{ gridColumn: '1 / -1' }}>
                    <PlayerList players={players} onActionComplete={fetchData} />
                </div>

                {/* Controls (Full Width) */}
                <div style={{ gridColumn: '1 / -1' }}>
                    <div className="card" style={{ marginBottom: '2rem' }}>
                        <h2>Auto Broadcast Stats</h2>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <input
                                    type="checkbox"
                                    id="autoBroadcast"
                                    checked={autoBroadcast}
                                    onChange={(e) => setAutoBroadcast(e.target.checked)}
                                    style={{ width: '20px', height: '20px' }}
                                />
                                <label htmlFor="autoBroadcast">Enable Auto-Broadcast CPU/Mem/FPS</label>
                            </div>

                            {autoBroadcast && (
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <label>Interval:</label>
                                    <select
                                        value={broadcastInterval}
                                        onChange={(e) => setBroadcastInterval(Number(e.target.value))}
                                        style={{ padding: '5px', background: '#333', color: 'white', border: '1px solid #555', borderRadius: '4px' }}
                                    >
                                        <option value={60000}>1 Minute</option>
                                        <option value={300000}>5 Minutes</option>
                                        <option value={600000}>10 Minutes</option>
                                        <option value={900000}>15 Minutes</option>
                                        <option value={1800000}>30 Minutes</option>
                                    </select>
                                </div>
                            )}
                        </div>
                    </div>

                    <ServerControls onActionComplete={fetchData} />
                </div>
            </div>
        </div >
    );
}
