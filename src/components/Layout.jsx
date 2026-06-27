import { useState } from 'react';

export default function Layout({ children, connected }) {
    return (
        <div className="layout">
            <header style={{ marginBottom: '2rem' }}>
                <h1 style={{ margin: 0 }}>PALWORLD SERVER</h1>
                <div style={{ color: 'var(--pal-blue)', fontWeight: 'bold' }}>MANAGER UI</div>
            </header>
            <main>
                {children}
            </main>
        </div>
    );
}
