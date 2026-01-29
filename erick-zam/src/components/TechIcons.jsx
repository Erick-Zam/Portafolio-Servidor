import React from 'react';

export const TechIcons = {
    React: (props) => (
        <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
            <path d="M12 21.365a9.366 9.366 0 0 1-9.365-9.365 9.366 9.366 0 0 1 9.365-9.365c5.176 0 9.365 4.195 9.365 9.365S17.176 21.365 12 21.365Z" fill="none" className="opacity-0" />
            <g stroke="currentColor" strokeWidth="1" fill="none">
                <ellipse cx="12" cy="12" rx="10" ry="4.5" />
                <ellipse cx="12" cy="12" rx="10" ry="4.5" transform="rotate(60 12 12)" />
                <ellipse cx="12" cy="12" rx="10" ry="4.5" transform="rotate(120 12 12)" />
            </g>
            <circle cx="12" cy="12" r="2" fill="currentColor" />
        </svg>
    ),
    Nextjs: (props) => (
        <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
            <path d="M12 24c6.627 0 12-5.373 12-12S18.627 0 12 0C5.373 0 0 5.373 0 12s5.373 12 12 12Z" fill="white" fillOpacity="0.1" />
            <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2Zm4.8 15.6L10.667 9.8V17.6h-2V6.4h2.267l5.866 7.6V6.4H19v11.2h-2.2Z" />
        </svg>
    ),
    TypeScript: (props) => (
        <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
            <path d="M2 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10S2 17.523 2 12Z" fill="#3178C6" />
            <path d="M11.5 14h-1v-4h-1v-1h3v1h-1v4Zm3.5 0h-1v-3.5h-1v-0.5h3v0.5h-1v3.5Z" fill="white" />
        </svg>
    ),
    Nodejs: (props) => (
        <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
            <path d="M12 2l-9.8 5.6v11.2l9.8 5.6 9.8-5.6V7.6L12 2zm0 2.2l7.7 4.4-2.8 1.6-4.9-2.8v-3.2zm-1.1 1.9l4.9 2.8-4.9 2.8-4.9-2.8 4.9-2.8zm-6.6 3.1l6.6-3.8v9.4l-6.6 3.8V9.2zm7.7 10.6l-6.6-3.8 2.8-1.6 3.8 2.2V20zm1.1-1.9v-5l4.9-2.8 2.8 1.6-7.7 6.2z" />
        </svg>
    ),
    TailwindCSS: (props) => (
        <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
            <path d="M12.001,4.8c-3.2,0-5.2,1.6-6,4.8c1.2-1.6,2.6-2.2,4.2-1.8c0.913,0.228,1.565,0.89,2.288,1.624 C13.666,10.618,15.027,12,18.001,12c3.2,0,5.2-1.6,6-4.8c-1.2,1.6-2.6,2.2-4.2,1.8c-0.913-0.228-1.565-0.89-2.288-1.624 C16.337,6.182,14.976,4.8,12.001,4.8z M6.001,12c-3.2,0-5.2,1.6-6,4.8c1.2-1.6,2.6-2.2,4.2-1.8c0.913,0.228,1.565,0.89,2.288,1.624 c1.177,1.194,2.538,2.576,5.512,2.576c3.2,0,5.2-1.6,6-4.8c-1.2,1.6-2.6,2.2-4.2,1.8c-0.913-0.228-1.565-0.89-2.288-1.624 C10.337,13.382,8.976,12,6.001,12z" />
        </svg>
    ),
    MongoDB: (props) => (
        <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
            <path d="M12 22C6.477 22 2 17.523 2 12S6.477 2 12 2s10 4.477 10 10-4.477 10-10 10Zm-.4-3.3c0 .2.1.3.4.3.2 0 .4-.2.4-.4l-.2-6.5c-.2-4.5-2.2-10.1-.4-10.1.6 0 .8.6.8 2.3 0 2.5-.2 5.1-.2 10.6 0 .9 0 2.1 1.2 3.1 1.2.9 2.5.5 2.5.5s-.8-2.6-.9-5.4c0-2.8.6-6 .6-6 1.4-2.8 0-4.7 0-4.7s-1.4 1.9-2 4.7l-.3 1.5c-.2-.5-.5-1.1-.9-1.7-.8-1.3-3.6-4.4-5.3-4.4-1.9 0-2 .2-2 .2s1.4 1.1 1.6 4.9c.1 3.8.3 7 .1 8.8 0 .6-.9 2.3-1.6 3.1 0 0 .5.6 2.1.2 1.4-.2 1.9-1.4 1.9-1.4l.2.4Z" />
        </svg>
    ),
    PostgreSQL: (props) => (
        <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
            <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2Zm0 18c-4.411 0-8-3.589-8-8s3.589-8 8-8 8 3.589 8 8-3.589 8-8 8Zm-1-13h2v4h-2zm-1 5h4v6h-4z" />
        </svg>
    ),
    Docker: (props) => (
        <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
            <path d="M13.9 11.23h2.6v2.5h-2.6v-2.5zm-3.4 0h2.6v2.5h-2.6v-2.5zm-3.3 0h2.6v2.5H7.2v-2.5zm-3.4 0H6.4v2.5H3.8v-2.5zm13.1-3.3h2.6v2.5h-2.6V7.93zm-3.4 0h2.6v2.5h-2.6V7.93zm-3.3 0h2.6v2.5H7.2V7.93zm10 0h2.6v2.5h-2.6V7.93zM23 15.58c0 2.76-1.57 3.87-4.17 3.87H5.08c-1.33 0-2.66-.5-3.08-1.04-.3-.39-.42-1.17 0-1.73.54-.7 1.68-1.06 1.68-1.06C6.18 13.92 6.18 10 6.18 10h12.63s1.29.35 1.5 1.94c.05.34.69.45.65.94-.03.48-.52.55-.42.94.13.56.81.5 1.5.5s1.21.36.96 1.25z" />
        </svg>
    ),
    Arduino: (props) => (
        <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
            <path d="M12 2a10 10 0 100 20 10 10 0 000-20zm-2 13c-1.66 0-3-1.34-3-3s1.34-3 3-3V7c-2.76 0-5 2.24-5 5s2.24 5 5 5v-2zm4 0v2c2.76 0 5-2.24 5-5s-2.24-5-5-5v2c1.66 0 3 1.34 3 3s-1.34 3-3 3z" />
        </svg>
    ),
    NestJS: (props) => (
        <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
            <path d="M22.067 17.5a.69.69 0 0 1-.223.633l-9.157 9.176a.69.69 0 0 1-.954 0L2.576 18.133a.69.69 0 0 1 .15-1.116l9-4.234a.69.69 0 0 1 .593.023l8.766 4.195a.65.65 0 0 1 .425.5zm-8.834 3.75l3.868-3.69-3.868-1.78v5.47zm-1.258 0V15.78l-3.87 1.782 3.87 3.69zM10.82 5.093l-5.63 7.854 5.63-2.67V5.093zm3.75 5.183l5.63 2.67-5.63-7.853v5.183z" fill="#E0234E" />
        </svg>
    ),
    GraphQL: (props) => (
        <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
            <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 18a8 8 0 1 1 8-8 8 8 0 0 1-8 8z" fill="#E10098" />
            <path d="M12 5.5l-4.5 7.8h9z" fill="#E10098" />
        </svg>
    ),
    AWS: (props) => (
        <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
            <path d="M12.5 17.5c-3.1 1.4-6.6.6-8.5-1.6-.5-.6-1-1.4-1.2-2.1-.2-.6 0-1 .4-1.2.3-.2.8-.2 1.3 0 .4.2.7.4 1 .7 1.8 1.8 5.6 1.7 7.7-.3.7-.7 1.1-1.3 1.1-1.9 0-.4-.1-.7-.4-.9-.5-.3-1.4-.4-2.8-.2-2.7.5-4.6.4-5.6-1.1-.6-.9-.4-2.3.4-3.5 1.5-2.2 4.9-2.7 7.6-1.1.7.4 1.3 1 1.7 1.6.2.4.1.8-.3 1.1-.3.3-.8.3-1.2.1-.2-.2-.5-.4-.7-.6-1.8-1.4-4.5-1-6 .8-.5.6-1 1.5-.7 2.1.2.4.9.4 2.8.1 3-.5 4.9-.3 5.9 1 .5.7.8 1.8.4 3-.6 2.1-2.2 3.8-3.6 4Zm-1.6 3.6c.1 0 .2 0 .4-.1.7-.2 1.5-.6 2.3-1.1.8-.6 1.1-.7 1.4-.6.3.1.5.3.6.7s-.1.8-.4 1.1c-1.1.8-2.5 1.4-3.8 1.6-.3 0-.6-.1-.8-.4-.2-.3-.2-.8-.1-1.2z" />
        </svg>
    ),
    Git: (props) => (
        <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
            <path d="M12 2L2 12h20L12 2zM3.5 13h17l-8.5 8.5L3.5 13z" fill="#F05032" />
        </svg>
    ),
    Linux: (props) => (
        <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 15c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5z" />
        </svg>
    ),
    Redis: (props) => (
        <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
            <path d="M5 2h14a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zm1 2v16h12V4H6zm3 3h6v2H9V7zm0 4h6v2H9v-2zm0 4h6v2H9v-2z" fill="#DC382D" />
        </svg>
    ),
    Firebase: (props) => (
        <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
            <path d="M4.6 12.8L2.4 15.6c-.3.4-.3 1 0 1.4l9.6 5.8 9.6-5.8c.4-.3.4-.8 0-1.2l-2.2-2.8-5-9.5c-.3-.6-1.1-.6-1.4 0l-1.9 3.6-2.9-5.3c-.3-.6-1.1-.6-1.4 0l-2.2 4.2-3 4z" fill="#FFCA28" />
        </svg>
    ),
    Default: (props) => (
        <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" />
            <path d="M12 6v12M6 12h12" stroke="currentColor" strokeWidth="2" />
        </svg>
    )
};

export const getTechIcon = (name) => {
    const normalized = name.toLowerCase().replace(/[\s\.]/g, '');
    if (normalized.includes('react')) return TechIcons.React;
    if (normalized.includes('next')) return TechIcons.Nextjs;
    if (normalized.includes('node')) return TechIcons.Nodejs;
    if (normalized.includes('mongo')) return TechIcons.MongoDB;
    if (normalized.includes('tailwind')) return TechIcons.TailwindCSS;
    if (normalized.includes('type')) return TechIcons.TypeScript;
    if (normalized.includes('postgres') || normalized.includes('sql')) return TechIcons.PostgreSQL;
    if (normalized.includes('docker')) return TechIcons.Docker;
    if (normalized.includes('arduino')) return TechIcons.Arduino;
    if (normalized.includes('nest')) return TechIcons.NestJS;
    if (normalized.includes('graphql')) return TechIcons.GraphQL;
    if (normalized.includes('aws')) return TechIcons.AWS;
    if (normalized.includes('git')) return TechIcons.Git;
    if (normalized.includes('linux')) return TechIcons.Linux;
    if (normalized.includes('redis')) return TechIcons.Redis;
    if (normalized.includes('firebase')) return TechIcons.Firebase;
    return TechIcons.Default;
};
