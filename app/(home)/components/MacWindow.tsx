import React from "react";

type MacWindowProps = {
    children: React.JSX.Element;
    heading: string;
    hoverable?: boolean;
};

export default function MacWindow({ children, heading, hoverable = false }: MacWindowProps): React.JSX.Element {
    return (
        <div className={`bg-panel border border-border rounded-xl shadow-[0 20px 60px -20px rgba(0,0,0,0.6)] flex flex-col w-full h-full overflow-hidden ${hoverable ? 'cursor-pointer hover:border-accent hover:scale-105 ease-in-out transition-all duration-300' : ''}`}>
            <div className="flex gap-2 items-center px-4 py-3 bg-panel-2 border-b border-border">
                <span className="w-2.5 h-2.5 bg-red-500 rounded-full"></span>
                <span className="w-2.5 h-2.5 bg-yellow-500 rounded-full"></span>
                <span className="w-2.5 h-2.5 bg-green-500 rounded-full"></span>
                <span className="text-xs text-text-dim ml-2.5 font-mono"> {heading} </span>
            </div>
            <div className="h-full w-full">
                {children}
            </div>
        </div>
    );
}