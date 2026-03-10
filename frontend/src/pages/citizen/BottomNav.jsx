// src/components/citizen/BottomNav.jsx
import React from 'react';
import { Home, PlusSquare, List, Users } from 'react-feather'; // Using react-feather for icons

const navItems = [
  { id: 'dashboard', icon: <Home />, label: 'Home' },
  { id: 'report', icon: <PlusSquare />, label: 'Report' },
  { id: 'myissues', icon: <List />, label: 'My Issues' },
  { id: 'community', icon: <Users />, label: 'Community' },
];

export default function BottomNav({ active, setActive }) {
  return (
    <nav className="bottom-nav">
      {navItems.map((item) => (
        <button
          key={item.id}
          className={`bottom-nav-item ${active === item.id ? 'active' : ''}`}
          onClick={() => setActive(item.id)}
        >
          {item.icon}
          <span>{item.label}</span>
        </button>
      ))}
    </nav>
  );
}