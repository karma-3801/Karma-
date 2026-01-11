
import { GoogleGenAI, Type } from "@google/genai";
import { Task, Routine, QuizSelections, GeneratedRoutineData, TutorialData } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateTutorialData = async (taskTitle: string): Promise<TutorialData> => {
  try {
    const prompt = `
      The user is initiating a "Neural Simulation" to learn: "${taskTitle}".
      Determine if this is for: Guitar, Piano, Drums, or Yoga.
      If it's Yoga, create a 6-step sequence of actual Yoga Poses (e.g. Tadasana, Vrikshasana).
      
      For 'highlightCoordinates' in Yoga:
      Return 5 coordinates per step representing skeletal nodes in 3D space (-5 to 5 range):
      1. Head (x,y,z)
      2. Left Hand (x,y,z)
      3. Right Hand (x,y,z)
      4. Left Foot (x,y,z)
      5. Right Foot (x,y,z)
      
      For other instruments:
      - Guitar: x = Fret (0-12), y = String (1-6)
      - Piano: x = Key Number (1-88), y = 0
      
      Return JSON only.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            instrument: { type: Type.STRING, enum: ['guitar', 'piano', 'drums', 'yoga', 'generic'] },
            steps: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  highlightCoordinates: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        x: { type: Type.NUMBER },
                        y: { type: Type.NUMBER },
                        z: { type: Type.NUMBER }
                      },
                      required: ["x", "y"]
                    }
                  }
                },
                required: ["id", "title", "description", "highlightCoordinates"]
              }
            }
          },
          required: ["instrument", "steps"]
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text);
    }
    throw new Error("No tutorial data");
  } catch (e) {
    return {
      instrument: 'generic',
      steps: [{ id: '1', title: 'Beginner Basics', description: 'Start with fundamental practice.', highlightCoordinates: [] }]
    };
  }
};

export const suggestGoalFromPrompt = async (userPrompt: string): Promise<{ name: string; strategy: string; tasks: Partial<Task>[] }> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `User Intention: "${userPrompt}". 
      Act as Karma AI, an elite behavioral architect. 
      1. Create a powerful, 2-3 word "Routine Name" that encapsulates this goal.
      2. Write a 1-sentence tactical strategy explaining the approach.
      3. Suggest 5 high-impact tasks. Identify if any are skill-based tutorials (add hasTutorial: true if it involves Yoga, Guitar, Piano, or Drums).
      Return JSON only.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            strategy: { type: Type.STRING },
            tasks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  category: { type: Type.STRING },
                  emoji: { type: Type.STRING },
                  hasTutorial: { type: Type.BOOLEAN }
                },
                required: ["title", "category", "emoji"]
              }
            }
          },
          required: ["name", "strategy", "tasks"]
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text);
    }
    throw new Error("No response");
  } catch (e) {
    console.error("Karma AI Failed:", e);
    return {
      name: "Focused Intent",
      strategy: "A balanced approach to your request.",
      tasks: [{ title: "Deep Focus Session", category: "Work", emoji: "🧠" }]
    };
  }
};

export const generateMemoryFragment = async (routine: Routine, target: 'Email' | 'Phone'): Promise<string> => {
  try {
    const taskSummary = routine.tasks.map(t => `${t.isCompleted ? '[DONE]' : '[TODO]'} ${t.title}`).join(', ');
    const prompt = `
      Routine: "${routine.name}".
      Tasks: ${taskSummary}.
      Target Channel: ${target}.
      
      If Phone: Create a punchy, 160-character SMS style reminder for the user.
      If Email: Create a 2-sentence tactical daily briefing.
      Ensure the tone is supportive yet disciplined. Do not use filler text.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });

    return response.text?.trim() || "Stay on track. Your tasks are waiting.";
  } catch (e) {
    return "Identity memory synced. Keep pushing forward.";
  }
};

export const generateTaskSuggestions = async (routineName: string, duration: string): Promise<Partial<Task>[]> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Suggest 5 concise tasks for a routine named "${routineName}" with a duration focus of "${duration}". 
      Return only the task title, a suitable emoji, a category (Work, Health, Learning, Home, Mindfulness), and hasTutorial (true if it involves learning Yoga or an instrument).`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              emoji: { type: Type.STRING },
              category: { type: Type.STRING },
              hasTutorial: { type: Type.BOOLEAN }
            },
            required: ["title", "emoji", "category"]
          }
        }
      }
    });

    if (response.text) {
        return JSON.parse(response.text) as Partial<Task>[];
    }
    return [];

  } catch (error) {
    console.error("Failed to generate tasks:", error);
    return [];
  }
};

export const enhanceTaskInput = async (userInput: string): Promise<Partial<Task>> => {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: `The user wants to add a task: "${userInput}". 
            1. Refine the title to be action-oriented and concise.
            2. Assign a suitable emoji.
            3. Assign a category.
            4. If it involves Yoga, Guitar, Drums, or Piano, set hasTutorial: true.
            `,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        title: { type: Type.STRING },
                        emoji: { type: Type.STRING },
                        category: { type: Type.STRING },
                        hasTutorial: { type: Type.BOOLEAN }
                    },
                    required: ["title", "emoji", "category"]
                }
            }
        });

        if (response.text) {
            return JSON.parse(response.text) as Partial<Task>;
        }
        return { title: userInput, emoji: '📌', category: 'General' };
    } catch (e) {
        console.error("Failed to enhance task", e);
        return { title: userInput, emoji: '📌', category: 'General' };
    }
}

export const generateMotivation = async (routine: Routine): Promise<{ message: string; subtext: string }> => {
    try {
        const completed = routine.tasks.filter(t => t.isCompleted).length;
        const total = routine.tasks.length;
        const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
        
        const prompt = `
            User stats: ${percent}% of daily tasks completed. Total tasks: ${total}.
            Routine Name: ${routine.name}.
            
            Generate a short, punchy, motivational message (max 10 words) as a 'message' and a 1-sentence friendly advice or observation as 'subtext'.
            If percent is high (>80%), praise them.
            If percent is low (<30%), be gentle and encouraging.
            Use emojis.
        `;

        const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        message: { type: Type.STRING },
                        subtext: { type: Type.STRING }
                    },
                    required: ["message", "subtext"]
                }
            }
        });

        if (response.text) {
            return JSON.parse(response.text);
        }
        return { message: "Keep pushing forward!", subtext: "Every small step counts towards your goal." };
    } catch (e) {
        return { message: "Seize the day!", subtext: "You have the power to change your habits." };
    }
}

export const generateComebackRoutine = async (answers: QuizSelections): Promise<GeneratedRoutineData> => {
    try {
        const diagnosticCode = `1${answers[1]}, 2${answers[2]}, 3${answers[3]}, 4${answers[4]}, 5${answers[5]}, 6${answers[6]}, 7${answers[7]}`;
        
        const prompt = `
            Act as an elite Behavioral Psychologist and High-Performance Strategist. 
            I am initiating a life "Comeback Arc".
            
            My Diagnostic Code is: ${diagnosticCode}
            
            Decode Key:
            1. Core Issue (A=Burnout, B=Procrastination Loop, C=Specific Failure, D=Total Reset)
            2. Energy Level (A=Critical/0-20%, B=Low/Foggy, C=Volatile/Distracted, D=High/Angry)
            3. The Enemy (A=Digital Addiction, B=Broken Sleep, C=Fear/Anxiety, D=Lack of Direction)
            4. Priority (A=Academic/Career, B=Physical Glow-up, C=Mental Clarity, D=Monk Mode)
            5. Availability (A=All Day Free, B=Student, C=9-5 Worker, D=Night Owl)
            6. Workflow Style (A=Military Time-blocking, B=Flexible Checklist, C=Eat the Frog, D=Gamified)
            7. Intensity (A=Soft Reset, B=Standard Sustainable, C=Hardcore 7-Day)

            Based strictly on this code combination, analyze my psychological state and constraints.
            Generate a "Daily Routine" (task list) that specifically counters my "Enemy" and respects my "Energy Level".
            Identify if any are skill-based tutorials (add hasTutorial: true).
            
            Output JSON format:
            {
                "name": "Creative Routine Name",
                "strategy": "A brief, tactical paragraph analyzing the code and explaining the strategy.",
                "tasks": [
                    { "title": "07:00 AM - Specific Action", "category": "Health", "emoji": "💧", "hasTutorial": false }
                ]
            }
        `;

        const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        name: { type: Type.STRING },
                        strategy: { type: Type.STRING },
                        tasks: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    title: { type: Type.STRING },
                                    category: { type: Type.STRING },
                                    emoji: { type: Type.STRING },
                                    hasTutorial: { type: Type.BOOLEAN }
                                },
                                required: ["title", "category", "emoji"]
                            }
                        }
                    },
                    required: ["name", "strategy", "tasks"]
                }
            }
        });

        if (response.text) {
            return JSON.parse(response.text) as GeneratedRoutineData;
        }
        throw new Error("No data returned");
    } catch (e) {
        console.error("Quiz Generation Failed", e);
        return {
            name: "Emergency Reset",
            strategy: "AI generation failed. Fallback to standard reset protocols.",
            tasks: [
                { title: "Hydrate immediately", category: "Health", emoji: "💧" },
                { title: "10 min meditation", category: "Mindfulness", emoji: "🧘" }
            ]
        };
    }
}

export const getSmartSuggestions = async (contextName: string, existingTasks: string[], categoryFilter?: string): Promise<Partial<Task>[]> => {
    try {
        let prompt = `
            The user is building a routine named "${contextName}".
            They already have these tasks: ${JSON.stringify(existingTasks)}.
            
            Suggest 5 NEW, specific, high-impact tasks that compliment the existing ones.
            Set hasTutorial: true for skill-based tasks (Yoga, Guitar, Piano, etc).
        `;

        if (categoryFilter && categoryFilter !== 'All') {
            prompt += ` Focus EXCLUSIVELY on the "${categoryFilter}" category.`;
        }

        prompt += `
            Do not duplicate existing tasks.
            Keep titles short.
            Return JSON array: [{ title, emoji, category, hasTutorial }]
        `;

        const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            title: { type: Type.STRING },
                            emoji: { type: Type.STRING },
                            category: { type: Type.STRING },
                            hasTutorial: { type: Type.BOOLEAN }
                        },
                        required: ["title", "emoji", "category"]
                    }
                }
            }
        });

        if (response.text) {
            return JSON.parse(response.text) as Partial<Task>[];
        }
        return [];
    } catch (e) {
        console.error("Smart Suggest Failed", e);
        return [];
    }
};
