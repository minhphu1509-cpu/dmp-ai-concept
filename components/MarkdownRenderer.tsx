import React from 'react';

interface MarkdownRendererProps {
    content: string;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
    const lines = content.split('\n');
    const elements: React.ReactElement[] = [];
    let listItems: string[] = [];

    const flushList = () => {
        if (listItems.length > 0) {
            elements.push(
                <ul key={`ul-${elements.length}`} className="list-disc list-inside space-y-1 my-2 pl-2">
                    {listItems.map((item, index) => (
                        <li key={`li-${index}`} className="text-neutral-300">{item}</li>
                    ))}
                </ul>
            );
            listItems = [];
        }
    };

    lines.forEach((line, index) => {
        if (line.startsWith('## ')) {
            flushList();
            elements.push(<h3 key={index} className="text-lg font-semibold text-amber-400 mt-4 mb-2">{line.substring(3)}</h3>);
        } else if (line.startsWith('- ') || line.startsWith('* ')) {
            listItems.push(line.substring(2));
        } else if (line.trim() === '') {
            flushList();
        } else {
            flushList();
            // Handle bold text within paragraphs
            const parts = line.split(/(\*\*.*?\*\*)/g).map((part, i) => {
                if (part.startsWith('**') && part.endsWith('**')) {
                    return <strong key={i}>{part.slice(2, -2)}</strong>;
                }
                return part;
            });
            elements.push(<p key={index} className="text-neutral-300 my-1">{parts}</p>);
        }
    });

    flushList(); // Flush any remaining list items at the end

    return <div className="text-sm space-y-2">{elements}</div>;
};