
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, Type, FunctionDeclaration } from "@google/genai";
import { MessageSquare, X, Send, Bot, Sparkles, Loader2, Minimize2, Maximize2 } from 'lucide-react';
import { Routine, Task } from '../types';
import { v4 as uuidv4 } from 'uuid';

interface ChatWidgetProps {
  routine: Routine;
  onUpdateRoutine: (newRoutine: Routine) => void;
  themeColor: string;
}

interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  isToolOutput?: boolean;
}

export const ChatWidget: React.FC<ChatWidgetProps> = ({ routine, onUpdateRoutine, themeColor }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    { id: 'init', role: 'model', text: "Hi! I'm your Routine Architect. I can help you organize tasks, fix typos, or restructure your day. How can I help?" }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize Gemini Client
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  // Define Tools
  const tools: FunctionDeclaration[] = [
    {
      name: 'addTask',
      description: 'Add a new task to the routine.',
      parameters: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: 'The title of the task' },
          category: { type: Type.STRING, description: 'The category: Work, Health, Learning, Home, Mindfulness' },
          emoji: { type: Type.STRING, description: 'A single emoji representing the task' }
        },
        required: ['title', 'category', 'emoji']
      }
    },
    {
      name: 'updateTaskTitle',
      description: 'Update or rename an existing task, useful for correcting typos.',
      parameters: {
        type: Type.OBJECT,
        properties: {
          taskId: { type: Type.STRING, description: 'The unique ID of the task to update' },
          newTitle: { type: Type.STRING, description: 'The corrected or new title' }
        },
        required: ['taskId', 'newTitle']
      }
    },
    {
      name: 'deleteTask',
      description: 'Remove a task from the routine.',
      parameters: {
        type: Type.OBJECT,
        properties: {
          taskId: { type: Type.STRING, description: 'The unique ID of the task to delete' }
        },
        required: ['taskId']
      }
    },
    {
      name: 'renameRoutine',
      description: 'Change the name of the entire routine.',
      parameters: {
        type: Type.OBJECT,
        properties: {
          newName: { type: Type.STRING, description: 'The new name for the routine' }
        },
        required: ['newName']
      }
    },
    {
      name: 'updateRoutineDuration',
      description: 'Update the duration of the routine (e.g., change to Week, Month, or a custom number of days).',
      parameters: {
        type: Type.OBJECT,
        properties: {
          duration: { type: Type.STRING, description: 'The type: Day, Week, Month, Year, or Custom' },
          customDays: { type: Type.NUMBER, description: 'If duration is Custom, the number of days for the routine.' }
        },
        required: ['duration']
      }
    }
  ];

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: Message = { id: uuidv4(), role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      // Create a session with context about the current routine
      const simplifiedTasks = routine.tasks.map(t => ({ id: t.id, title: t.title, category: t.category }));
      const contextPrompt = `
        Current Routine Name: "${routine.name}".
        Current Duration: "${routine.duration}" ${routine.customEndDate ? `(Custom end: ${new Date(routine.customEndDate).toLocaleDateString()})` : ''}.
        Current Tasks: ${JSON.stringify(simplifiedTasks)}.
        
        You are an assistant for a routine management app. 
        Your goal is to help the user manage their routine.
        If the user mentions a mistake or typo, use the 'updateTaskTitle' tool to fix it.
        If they want to change the schedule duration (e.g., "make this a 2 week sprint"), use 'updateRoutineDuration'.
        Always look at the Current Tasks list to find the correct IDs.
      `;

      // Construct history for the API
      const history = messages.filter(m => !m.isToolOutput).map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));

      // Add the current user message with the invisible context context
      const contentParts = [
        { text: `[SYSTEM CONTEXT: ${contextPrompt}]` },
        { text: userMsg.text }
      ];

      // Call API
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: [...history, { role: 'user', parts: contentParts }],
        config: {
          tools: [{ functionDeclarations: tools }]
        }
      });

      const functionCalls = response.functionCalls;
      
      if (functionCalls && functionCalls.length > 0) {
        // Handle Function Calls
        const toolResponses = [];
        let updatedRoutine = { ...routine };
        let actionDescription = '';

        for (const call of functionCalls) {
          const args = call.args as any;
          
          if (call.name === 'addTask') {
            const newTask: Task = {
              id: uuidv4(),
              title: args.title,
              category: args.category,
              emoji: args.emoji,
              isCompleted: false,
              streak: 0,
              history: [],
              createdAt: Date.now()
            };
            updatedRoutine.tasks = [newTask, ...updatedRoutine.tasks];
            toolResponses.push({
                functionResponse: { name: 'addTask', response: { result: `Added task: ${args.title}` } }
            });
            actionDescription = `I've added "${args.title}" to your list.`;
          } 
          else if (call.name === 'updateTaskTitle') {
            updatedRoutine.tasks = updatedRoutine.tasks.map(t => 
              t.id === args.taskId ? { ...t, title: args.newTitle } : t
            );
            toolResponses.push({
                functionResponse: { name: 'updateTaskTitle', response: { result: `Updated task ${args.taskId} to ${args.newTitle}` } }
            });
            actionDescription = `I've corrected that to "${args.newTitle}".`;
          }
          else if (call.name === 'deleteTask') {
            updatedRoutine.tasks = updatedRoutine.tasks.filter(t => t.id !== args.taskId);
            toolResponses.push({
                functionResponse: { name: 'deleteTask', response: { result: `Deleted task ${args.taskId}` } }
            });
            actionDescription = `Task removed.`;
          }
          else if (call.name === 'renameRoutine') {
            updatedRoutine.name = args.newName;
            toolResponses.push({
                functionResponse: { name: 'renameRoutine', response: { result: `Renamed routine to ${args.newName}` } }
            });
            actionDescription = `Routine renamed to "${args.newName}".`;
          }
          else if (call.name === 'updateRoutineDuration') {
              updatedRoutine.duration = args.duration;
              if (args.duration === 'Custom' && args.customDays) {
                  const date = new Date();
                  date.setDate(date.getDate() + args.customDays);
                  date.setHours(23, 59, 59, 999);
                  updatedRoutine.customEndDate = date.getTime();
                  actionDescription = `Updated routine to a custom duration of ${args.customDays} days.`;
              } else {
                  updatedRoutine.customEndDate = undefined;
                  actionDescription = `Updated routine duration to ${args.duration}.`;
              }
              toolResponses.push({
                  functionResponse: { name: 'updateRoutineDuration', response: { result: `Duration updated to ${args.duration}` } }
              });
          }
        }

        // Apply updates to app state
        onUpdateRoutine(updatedRoutine);

        // Send function response back to model to get final text
        const secondResponse = await ai.models.generateContent({
           model: 'gemini-3-flash-preview',
           contents: [
             ...history, 
             { role: 'user', parts: contentParts },
             { role: 'model', parts: functionCalls.map(fc => ({ functionCall: fc })) }, // Add the function call itself to history
             { role: 'function', parts: toolResponses.map(tr => tr.functionResponse) } // Add the result
           ]
        });

        const finalText = secondResponse.text || actionDescription;
        setMessages(prev => [...prev, { id: uuidv4(), role: 'model', text: finalText }]);

      } else {
        // Just text response
        const text = response.text || "I'm not sure how to help with that, but I'm learning!";
        setMessages(prev => [...prev, { id: uuidv4(), role: 'model', text: text }]);
      }

    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { id: uuidv4(), role: 'model', text: "Sorry, I encountered an error while processing that." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Floating Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`fixed bottom-6 right-6 z-50 p-4 rounded-full shadow-2xl transition-all duration-300 hover:scale-110 flex items-center justify-center ${isOpen ? 'rotate-90 bg-zinc-800' : 'bg-white'}`}
        style={{ backgroundColor: isOpen ? '#27272a' : themeColor }}
      >
        {isOpen ? <X className="text-white" /> : <MessageSquare className="text-white" />}
      </button>

      {/* Chat Window */}
      <div 
        className={`fixed bottom-24 right-6 w-[350px] md:w-[400px] bg-white rounded-3xl shadow-2xl border border-zinc-100 overflow-hidden z-40 transition-all duration-300 origin-bottom-right flex flex-col ${
            isOpen ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-90 translate-y-10 pointer-events-none'
        }`}
        style={{ height: isMinimized ? '80px' : '500px' }}
      >
        {/* Header */}
        <div className="p-4 flex items-center justify-between border-b border-zinc-100 bg-zinc-50/80 backdrop-blur-md">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white shadow-lg">
                    <Bot size={20} />
                </div>
                <div>
                    <h3 className="font-bold text-zinc-800 text-sm">Routine Architect</h3>
                    <p className="text-[10px] text-zinc-500 font-medium flex items-center gap-1">
                        <Sparkles size={8} className="text-indigo-500" /> AI Powered
                    </p>
                </div>
            </div>
            <button onClick={() => setIsMinimized(!isMinimized)} className="p-2 text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 rounded-lg transition-colors">
                {isMinimized ? <Maximize2 size={16} /> : <Minimize2 size={16} />}
            </button>
        </div>

        {/* Messages Body */}
        {!isMinimized && (
            <>
                <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/30 scrollbar-thin">
                    {messages.map((msg) => (
                        <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div 
                                className={`max-w-[85%] p-3 rounded-2xl text-sm leading-relaxed shadow-sm ${
                                    msg.role === 'user' 
                                    ? 'bg-zinc-800 text-white rounded-tr-none' 
                                    : 'bg-white text-zinc-700 border border-zinc-100 rounded-tl-none'
                                }`}
                                style={msg.role === 'user' ? { backgroundColor: themeColor } : {}}
                            >
                                {msg.text}
                            </div>
                        </div>
                    ))}
                    {isLoading && (
                        <div className="flex justify-start">
                            <div className="bg-white p-3 rounded-2xl rounded-tl-none border border-zinc-100 shadow-sm flex items-center gap-2">
                                <Loader2 size={16} className="animate-spin text-zinc-400" />
                                <span className="text-xs text-zinc-400 font-medium">Thinking...</span>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div className="p-3 bg-white border-t border-zinc-100">
                    <form 
                        onSubmit={(e) => { e.preventDefault(); handleSend(); }}
                        className="flex items-center gap-2 bg-zinc-50 p-1.5 rounded-full border border-zinc-200 focus-within:ring-2 focus-within:ring-zinc-100 focus-within:border-zinc-300 transition-all"
                    >
                        <input 
                            type="text" 
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Ask me to add a task or fix a typo..." 
                            className="flex-1 bg-transparent px-4 py-2 text-sm focus:outline-none text-zinc-700 placeholder:text-zinc-400"
                        />
                        <button 
                            type="submit" 
                            disabled={!input.trim() || isLoading}
                            className="p-2.5 rounded-full text-white shadow-md disabled:opacity-50 disabled:shadow-none transition-all hover:scale-105 active:scale-95"
                            style={{ backgroundColor: themeColor }}
                        >
                            <Send size={16} />
                        </button>
                    </form>
                </div>
            </>
        )}
      </div>
    </>
  );
};
