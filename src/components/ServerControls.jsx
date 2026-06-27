import { useState } from 'react';
import palApi from '../services/palworldApi';

export default function ServerControls({ onActionComplete }) {
    const [shutdownMsg, setShutdownMsg] = useState('Server shutting down in 10s...');
    const [seconds, setSeconds] = useState(10);

    const handleShutdown = async () => {
        if (!confirm(`Shutdown server in ${seconds}s?`)) return;
        try {
            await palApi.shutdown(seconds, shutdownMsg);
            alert('Shutdown initiated.');
            if (onActionComplete) onActionComplete();
        } catch (err) {
            alert('Failed to shutdown server.');
        }
    };

    const handleStop = async () => {
        if (!confirm('FORCE STOP SERVER? This avoids saving data.')) return;
        try {
            await palApi.stop();
            alert('Server stopped.');
            if (onActionComplete) onActionComplete();
        } catch (err) {
            alert('Failed to stop server.');
        }
    };

    const handleAnnounce = async (e) => {
        e.preventDefault();
        const msg = e.target.elements.message.value;
        if (!msg) return;
        try {
            await palApi.announce(msg);
            e.target.reset();
            alert('Announcement sent!');
            if (onActionComplete) onActionComplete();
        } catch (err) {
            alert('Failed to send announcement');
        }
    };

    return (
        <div className="card">
            <h2>Admin Controls</h2>

            <div style={{ marginBottom: '2rem' }}>
                <h3>Broadcast</h3>
                <form onSubmit={handleAnnounce} style={{ display: 'flex', gap: '1rem' }}>
                    <input name="message" placeholder="Broadcast message..." style={{ flex: 1, padding: '10px', borderRadius: '4px', border: '1px solid #444', background: '#222', color: 'white' }} />
                    <button type="submit">📢 Announce</button>
                </form>
            </div>

            <div style={{ marginBottom: '1rem', borderTop: '1px solid #444', paddingTop: '1rem' }}>
                <h3>Power Management</h3>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                        <input type="number" value={seconds} onChange={e => setSeconds(e.target.value)} style={{ width: '60px', padding: '5px' }} />
                        <span>sec</span>
                    </div>
                    <input value={shutdownMsg} onChange={e => setShutdownMsg(e.target.value)} placeholder="Shutdown Reason" style={{ padding: '5px', flex: 1 }} />
                    <button onClick={handleShutdown} style={{ background: '#f0ad4e' }}>⚠️ Shutdown</button>
                    <button onClick={handleStop} className="btn-danger">☠️ Force Stop</button>
                </div>
            </div>
        </div>
    );
}
