// cast.js — Kisah Pembunuh 100 Orang.
export const QAMIS = '#f2ecdc';
export const PEMBUNUH = { top: 'dress', color: '#1e1a1c', head: 'hood', headColor: '#5a1a1a' };   // dark robe, blood-red head cloth
export const ABID = { top: 'dress', color: '#6a6050', head: 'hood', headColor: '#e8e0cc' };       // the pious worshipper
export const ALIM = { top: 'dress', color: '#3a4a5a', head: 'hood', headColor: '#f4f0e4' };       // the scholar (part 2)
export const TAMU = { top: 'dress', color: '#f8f4ea', head: 'hood', headColor: '#ffffff' };       // angel in human form
export const WARGA = ['#7a5a3a', '#3a5a6a', '#6a3a3a', '#4a5a3a', '#5a4a6a'].map((c, i) => ({ top: 'dress', color: ['#2a2018', '#1e2428', '#2a1e1e'][i % 3], head: i % 2 ? 'none' : 'hood', headColor: c }));
