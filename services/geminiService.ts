import { GoogleGenAI, Type, Schema } from "@google/genai";
import { Difficulty, Goal, Exercise, WorkoutRoutine } from "../types";

// Initialize Gemini Client
// Note: In a real app, never expose API keys on the client side.
// This is for demonstration purposes adhering to the prompt instructions using process.env.API_KEY.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const workoutResponseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: "A catchy title for the workout routine" },
    durationMinutes: { type: Type.NUMBER, description: "Estimated duration in minutes" },
    caloriesBurnedEst: { type: Type.NUMBER, description: "Estimated calories burned" },
    exercises: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING, description: "Name of the exercise" },
          sets: { type: Type.NUMBER },
          reps: { type: Type.STRING, description: "Repetitions range (e.g., '10-12' or '30s')" },
          restSeconds: { type: Type.NUMBER, description: "Rest time in seconds between sets" },
          notes: { type: Type.STRING, description: "Brief tip for form or focus" },
        },
        required: ["name", "sets", "reps", "restSeconds"],
      },
    },
  },
  required: ["title", "durationMinutes", "caloriesBurnedEst", "exercises"],
};

export const generateWorkoutPlan = async (
  goal: Goal,
  difficulty: Difficulty,
  duration: number,
  equipment: string
): Promise<Partial<WorkoutRoutine>> => {
  try {
    const model = "gemini-2.5-flash";
    const prompt = `
      Create a detailed workout routine for a user with the following preferences:
      - Goal: ${goal}
      - Difficulty Level: ${difficulty}
      - Target Duration: ${duration} minutes
      - Available Equipment: ${equipment}

      The response must be in Korean language.
      Focus on safety and effectiveness.
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: workoutResponseSchema,
        systemInstruction: "You are an expert personal trainer. Provide output in strict JSON format.",
      },
    });

    if (response.text) {
        const data = JSON.parse(response.text);
        return {
            title: data.title,
            durationMinutes: data.durationMinutes,
            caloriesBurnedEst: data.caloriesBurnedEst,
            exercises: data.exercises.map((ex: any) => ({
                ...ex,
                completed: false
            })),
            goal: goal,
            difficulty: difficulty,
            isCompleted: false
        };
    }
    throw new Error("No data returned from AI");
  } catch (error) {
    console.error("Error generating workout:", error);
    throw error;
  }
};
