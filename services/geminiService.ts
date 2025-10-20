import { GoogleGenAI, Type } from "@google/genai";
import { Quiz, Question } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const quizSchema = {
  type: Type.OBJECT,
  properties: {
    questions: {
      type: Type.ARRAY,
      description: "An array of 50 multiple-choice questions.",
      items: {
        type: Type.OBJECT,
        properties: {
          question: {
            type: Type.STRING,
            description: "The question text.",
          },
          options: {
            type: Type.ARRAY,
            description: "An array of exactly 4 possible answers.",
            items: { type: Type.STRING },
          },
          correctAnswer: {
            type: Type.STRING,
            description: "The correct answer from the options array.",
          },
          explanation: {
            type: Type.STRING,
            description: "A detailed explanation for why the correct answer is right, especially useful for exam preparation.",
          },
        },
        required: ["question", "options", "correctAnswer", "explanation"],
      },
    },
  },
  required: ["questions"],
};

export const generateQuiz = async (topic: string, language: string, difficulty: string): Promise<Quiz> => {
  const prompt = `
    You are an expert quiz creator for competitive exams in India (like SSC, UPSC, State PSCs).
    Your task is to generate a challenging and highly accurate quiz on the topic(s): "${topic}".
    The quiz must be generated entirely in the following language: ${language}.
    The desired difficulty level for the questions is: "${difficulty}".

    Follow these instructions precisely:
    1.  Generate exactly 50 unique multiple-choice questions (MCQs).
    2.  Each question must have exactly 4 options.
    3.  One of the options must be the correct answer.
    4.  For each question, provide a concise but detailed explanation for the correct answer. The explanation should clarify the concept and be helpful for learning.
    5.  The questions should be well-researched, accurate, and relevant for top-tier competitive exams.
    6.  Adjust the complexity of questions based on the difficulty level:
        - Easy: Foundational concepts and direct questions.
        - Medium: Application-based questions requiring some analysis.
        - Hard: Complex questions involving multiple concepts or nuanced details.
        - Advanced: Very deep, analytical questions requiring in-depth knowledge, suitable for subject matter experts.
    7.  Ensure there are no duplicate questions or options within a question.
    8.  Return the output as a single JSON object that strictly adheres to the provided schema. Do not include any markdown formatting or introductory text outside of the JSON object.
    `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: quizSchema,
        temperature: 0.7,
      },
    });

    const jsonString = response.text.trim();
    const parsedResponse = JSON.parse(jsonString) as { questions: Question[] };

    if (!parsedResponse.questions || parsedResponse.questions.length === 0) {
      throw new Error("API returned an empty list of questions.");
    }
    
    const quizId = Date.now().toString();
    
    return {
      id: quizId,
      topic: topic,
      language: language,
      difficulty: difficulty,
      questions: parsedResponse.questions,
      createdAt: new Date().toISOString(),
    };

  } catch (error) {
    console.error("Error generating quiz:", error);
    throw new Error("Failed to generate quiz. The model may be unable to produce content for the requested topic. Please try a different topic.");
  }
};