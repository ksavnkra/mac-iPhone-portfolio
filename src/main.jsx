import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

// An iPhone on phones and in narrow windows, a Mac everywhere else. Only the one that is needed gets downloaded.
// The second half is a phone held sideways. It asks for the screen's height, because a keyboard shortens the page.
const narrow = matchMedia('(max-width: 600px), (pointer: coarse) and (max-device-height: 500px)');
const iphone = /iPhone|iPod/.test(navigator.userAgent);
// Each version has its own styles for the whole page, so changing over means loading again.
if (!iphone) narrow.addEventListener('change', () => location.reload());
const { default: App } = await (iphone || narrow.matches ? import('./iphone/IPhone.jsx') : import('./App.jsx'));
createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>);
