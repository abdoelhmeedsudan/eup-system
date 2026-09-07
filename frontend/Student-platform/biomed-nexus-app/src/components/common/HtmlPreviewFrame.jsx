import React from 'react';

// Renders lesson HTML (the "simulator") in a sandboxed iframe: no allow-same-origin,
// so the embedded page's scripts can't reach the parent app or read cookies/storage.
const HtmlPreviewFrame = ({ html, height = 420, title = 'Lesson simulator' }) => {
    if (!html || !html.trim()) {
        return null;
    }

    return (
        <iframe
            title={title}
            srcDoc={html}
            sandbox="allow-scripts allow-forms"
            style={{
                width: '100%',
                height,
                border: '1px solid var(--border-color, #e2e8f0)',
                borderRadius: '0.75rem',
                background: '#fff',
            }}
        />
    );
};

export default HtmlPreviewFrame;
