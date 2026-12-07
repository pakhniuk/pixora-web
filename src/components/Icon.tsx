const paths = {
  play: 'm9 6 10 6-10 6V6Z',
  moon: 'M20.7 14A8.9 8.9 0 0 1 10 3.3 9 9 0 1 0 20.7 14Z',
  screen:
    'M3 8V5a2 2 0 0 1 2-2h3m8 0h3a2 2 0 0 1 2 2v3M3 16v3a2 2 0 0 0 2 2h3m8 0h3a2 2 0 0 0 2-2v-3M8 8h8v8H8z',
  close: 'm6 6 12 12M18 6 6 18',
  scan: 'M8 3H5a2 2 0 0 0-2 2v3m13-5h3a2 2 0 0 1 2 2v3M3 16v3a2 2 0 0 0 2 2h3m13-5v3a2 2 0 0 1-2 2h-3M3 12h18',
  layers: 'm12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5',
  tray: 'M4 5h16l2 9v5a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-5l2-9ZM2 14h6l2 3h4l2-3h6',
  lock: 'M7 10V7a5 5 0 0 1 10 0v3m-5 4v3m-6-7h12a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Z',
  check: 'm5 12 4 4L19 6',
  refresh: 'M20 8a9 9 0 1 0 1 7m-1-12v5h-5',
  compare: 'M4 5h6v14H4zM14 5h6v14h-6z',
  trash: 'M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 4v5m4-5v5',
  github:
    'M9 19c-4 1-4-2-6-2.5m12 4v-3.2c0-.9-.3-1.5-.8-1.9 3-.4 5.8-1.4 5.8-6a4.7 4.7 0 0 0-1.3-3.3c.2-.9.2-2-.2-3.3 0 0-1.1-.3-3.5 1.3a13.5 13.5 0 0 0-6 0C6.6 2.5 5.5 2.8 5.5 2.8c-.4 1.3-.4 2.4-.2 3.3A4.7 4.7 0 0 0 4 9.4c0 4.5 2.8 5.6 5.8 6-.5.4-.8 1.1-.8 1.9v3.2',
};

export function Icon({ name, size = 19 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
