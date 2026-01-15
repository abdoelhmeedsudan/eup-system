import { useState, useEffect } from 'react';

const useCounter = (end, duration = 2000, start = 0) => {
    const [count, setCount] = useState(start);

    useEffect(() => {
        let startTime = null;
        const finalValue = parseInt(end.toString().replace(/\D/g, '')); // Extract number from string like "+10k" -> 10 or 10000 depending on logic, but here assume we pass numbers or handle string externally.
        // Actually, let's keep it simple: assume 'end' is a number, OR we parse it if it's a string with suffixes inside the component logic. 
        // For now, let's assume the user passes a number to animate.
        // Wait, the stats are strings like "+10k". 
        // I'll make the hook animate a value from 0 to 1, and the consumer can multiply.
        // OR better: Just animate from 0 to N.

        // Let's rely on the consumer to pass a numeric target.
        if (typeof end !== 'number') return;

        const animate = (timestamp) => {
            if (!startTime) startTime = timestamp;
            const progress = timestamp - startTime;
            const percentage = Math.min(progress / duration, 1);

            setCount(Math.floor(start + (end - start) * percentage));

            if (progress < duration) {
                requestAnimationFrame(animate);
            } else {
                setCount(end);
            }
        };

        requestAnimationFrame(animate);
    }, [end, duration, start]);

    return count;
};

export default useCounter;
