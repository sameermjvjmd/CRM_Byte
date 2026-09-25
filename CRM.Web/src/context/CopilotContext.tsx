import React, { createContext, useContext, useState, type ReactNode } from 'react';

export interface ChatMessage {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: Date;
}

interface CopilotContextType {
    isOpen: boolean;
    setIsOpen: (isOpen: boolean) => void;
    toggleCopilot: () => void;
    contextData: any;
    setContextData: (data: any) => void;
    messages: ChatMessage[];
    addMessage: (message: Omit<ChatMessage, 'id' | 'timestamp'>) => void;
    clearMessages: () => void;
}

const CopilotContext = createContext<CopilotContextType | undefined>(undefined);

export const CopilotProvider = ({ children }: { children: ReactNode }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [contextData, setContextData] = useState<any>(null);
    const [messages, setMessages] = useState<ChatMessage[]>([]);

    const toggleCopilot = () => setIsOpen(!isOpen);

    const addMessage = (msg: Omit<ChatMessage, 'id' | 'timestamp'>) => {
        const newMessage: ChatMessage = {
            ...msg,
            id: Math.random().toString(36).substring(7),
            timestamp: new Date(),
        };
        setMessages((prev) => [...prev, newMessage]);
    };

    const clearMessages = () => setMessages([]);

    return (
        <CopilotContext.Provider value={{
            isOpen, setIsOpen, toggleCopilot,
            contextData, setContextData,
            messages, addMessage, clearMessages
        }}>
            {children}
        </CopilotContext.Provider>
    );
};

export const useCopilot = () => {
    const context = useContext(CopilotContext);
    if (context === undefined) {
        throw new Error('useCopilot must be used within a CopilotProvider');
    }
    return context;
};
