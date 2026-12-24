import React, { useState } from 'react';
import { Users } from 'lucide-react';
import { getStoredUsers } from '../../utils/mockApi';

/**
 * Teacher Students Roster View
 * Allows teachers to inspect enrolled candidates, departments, and verification credentials
 */
export default function TeacherStudentsView() {
  const [searchTerm, setSearchTerm] = useState('');
  // Filter out legacy dummy students so new teachers start with only authentic registered students
  const students = getStoredUsers().filter(
    (u) =>
      u.role === 'student' &&
      u.active &&
      u.id !== 'usr_001' &&
      u.id !== 'usr_002' &&
      u.email !== 'dummystudent@gmail.com' &&
      u.email !== 'teststudent@gmail.com' &&
      u.name !== 'Dummy Student' &&
      u.name !== 'Test Student'
  );

  const filtered = students.filter(
    (s) =>
      s.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.identifier?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ margin: '0 0 4px', fontSize: '1.4rem', color: 'var(--tp-text-primary)' }}>
            Enrolled Students Roster ({students.length})
          </h2>
          <p style={{ margin: 0, fontSize: '0.84375rem', color: 'var(--tp-text-muted)' }}>
            Institutional student database approved for online examination testing.
          </p>
        </div>

        <div style={{ width: '100%', maxWidth: '280px' }}>
          <input
            type="text"
            className="teacher-input"
            placeholder="Search candidates..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="teacher-card" style={{ textAlign: 'center', padding: '3.5rem 1.5rem' }}>
          <div
            className="tp-dash-metric-icon is-emerald"
            style={{ width: '48px', height: '48px', borderRadius: '12px', margin: '0 auto 12px' }}
          >
            <Users size={22} />
          </div>
          <h3 style={{ margin: '0 0 6px', fontSize: '1.1rem', color: 'var(--tp-text-primary)' }}>
            No Registered Students Found
          </h3>
          <p style={{ margin: 0, fontSize: '0.84375rem', color: 'var(--tp-text-muted)', maxWidth: '440px', marginInline: 'auto' }}>
            New student candidates who register and get verified will appear in your department roster.
          </p>
        </div>
      ) : (
        <div className="teacher-card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.84375rem' }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--tp-surface-hover)', borderBottom: '1px solid var(--tp-border)' }}>
                  <th style={{ padding: '0.85rem 1.25rem', color: 'var(--tp-text-muted)', fontSize: '0.72rem', letterSpacing: '0.06em' }}>CANDIDATE</th>
                  <th style={{ padding: '0.85rem 1.25rem', color: 'var(--tp-text-muted)', fontSize: '0.72rem', letterSpacing: '0.06em' }}>ROLL NUMBER</th>
                  <th style={{ padding: '0.85rem 1.25rem', color: 'var(--tp-text-muted)', fontSize: '0.72rem', letterSpacing: '0.06em' }}>COLLEGE / ACADEMY</th>
                  <th style={{ padding: '0.85rem 1.25rem', color: 'var(--tp-text-muted)', fontSize: '0.72rem', letterSpacing: '0.06em' }}>DEPARTMENT</th>
                  <th style={{ padding: '0.85rem 1.25rem', color: 'var(--tp-text-muted)', fontSize: '0.72rem', letterSpacing: '0.06em' }}>PROCTOR STATUS</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((s) => (
                  <tr key={s.id} className="tp-dash-tr">
                    <td style={{ padding: '0.85rem 1.25rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div className="tp-avatar-emerald">
                          {s.name?.slice(0, 2).toUpperCase() || 'ST'}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, color: 'var(--tp-text-primary)' }}>{s.name}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--tp-text-muted)' }}>{s.email}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '0.85rem 1.25rem', fontFamily: 'JetBrains Mono, monospace', fontWeight: 600, color: 'var(--tp-text-secondary)', fontVariantNumeric: 'tabular-nums' }}>
                      {s.identifier}
                    </td>
                    <td style={{ padding: '0.85rem 1.25rem', color: 'var(--tp-text-secondary)' }}>
                      {s.college}
                    </td>
                    <td style={{ padding: '0.85rem 1.25rem', color: 'var(--tp-text-muted)' }}>
                      {s.department}
                    </td>
                    <td style={{ padding: '0.85rem 1.25rem' }}>
                      <span className={`tp-pill-badge ${s.status === 'approved' ? 'is-clean' : 'is-warn'}`}>
                        {s.status === 'approved' ? 'VERIFIED' : 'PENDING'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
