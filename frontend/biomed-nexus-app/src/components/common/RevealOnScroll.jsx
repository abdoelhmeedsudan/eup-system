import React, { useEffect, useState } from 'react';
import useIntersectionObserver from '../../hooks/useIntersectionObserver';

const RevealOnScroll = ({ children, className = '', delay = 0 }) => {
    const [ref, isIntersecting] = useIntersectionObserver({ threshold: 0.1 });

    // Since useIntersectionObserver already handles the "trigger once" logic (via disconnect),
    // we can just use isIntersecting directly.

    const delayClass = delay ? `delay - ${delay} ` : '';

    return (
        <div
            ref={ref}
            className={`animate - on - scroll ${isIntersecting ? 'animate-fade-up' : ''} ${delayClass} ${className} `}
        >
            {children}
        </div>
    );
};

export default RevealOnScroll;
