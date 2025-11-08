import { GoogleGenAI, Type } from "@google/genai";
import { MOCK_USAGE_DATA, MOCK_LEAKS } from '../constants';
import { ChatMessage, UsageData, AIInsight, ForecastInput, ForecastResult, ApplianceUsage } from "../types";
import { ShowerIcon, ToiletIcon, FaucetIcon, WashingMachineIcon, DishwasherIcon, OutdoorIcon, LeakIcon as OtherIcon } from "../components/icons";
import React from "react";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const APPLIANCE_ICONS: { [key: string]: React.FC<{className?: string}> } = {
    "Showers": ShowerIcon,
    "Toilets": ToiletIcon,
    "Faucets": FaucetIcon,
    "Washing Machine": WashingMachineIcon,
    "Dishwasher": DishwasherIcon,
    "Outdoor": OutdoorIcon,
    "Other/Leaks": OtherIcon,
};

const APPLIANCE_COLORS: { [key: string]: string } = {
    "Showers": "bg-blue-400",
    "Toilets": "bg-cyan-400",
    "Faucets": "bg-teal-400",
    "Washing Machine": "bg-sky-400",
    "Dishwasher": "bg-indigo-400",
    "Outdoor": "bg-green-400",
    "Other/Leaks": "bg-gray-400",
};


export async function getAiSuggestions(usageData: UsageData[]): Promise<string[]> {
  try {
    // FIX: Updated prompt to be more concise as JSON formatting is handled by the API.
    const prompt = `
      Based on the following daily water usage data (in liters) for the last week, provide three short, actionable, and encouraging water-saving tips.
      Each tip should be a single sentence.
      Data: ${JSON.stringify(usageData)}
      Example tips: "Try watering your garden before 8 AM to reduce evaporation." or "You saved 15 liters compared to yesterday, keep it up!"
    `;

    // FIX: Use responseSchema to enforce JSON output for more reliable parsing.
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.STRING,
            description: "A water-saving tip."
          }
        }
      }
    });
    
    const suggestions = JSON.parse(response.text);
    return suggestions;
  } catch (error) {
    console.error("Error fetching AI suggestions:", error);
    return [
      "Water your plants early in the morning.",
      "Consider installing low-flow showerheads.",
      "Check for toilet leaks regularly."
    ];
  }
}

export async function getAIPredictions(usageData: UsageData[]): Promise<AIInsight> {
  try {
    // FIX: Updated prompt to be more concise as JSON formatting is handled by the API.
    const prompt = `
      Analyze the following daily water usage data for the past week.
      Data: ${JSON.stringify(usageData)}
      Based on this data, provide:
      1. "predictedUsage": A prediction for tomorrow's water usage in liters (integer).
      2. "confidence": A confidence score for this prediction as a percentage (integer from 0 to 100).
      3. "anomaly": A brief description of any detected anomaly (e.g., "Unusually high usage on Saturday night.") or null if none is detected.
    `;

    // FIX: Use responseSchema to enforce JSON output for more reliable parsing.
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            predictedUsage: { type: Type.INTEGER, description: "A prediction for tomorrow's water usage in liters." },
            confidence: { type: Type.INTEGER, description: "A confidence score for this prediction as a percentage (0-100)." },
            anomaly: { type: Type.STRING, description: "A brief description of any detected anomaly, or null if none is detected." }
          },
          required: ["predictedUsage", "confidence", "anomaly"]
        }
      }
    });

    return JSON.parse(response.text);

  } catch (error) {
    console.error("Error fetching AI predictions:", error);
    return {
      predictedUsage: 375,
      confidence: 78,
      anomaly: "Weekend usage seems higher than weekdays. Consider checking sprinklers."
    };
  }
}

export async function getChatbotResponse(userMessage: string, chatHistory: ChatMessage[]): Promise<string> {
    try {
        // FIX: Use systemInstruction for persistent context and persona.
        const systemInstruction = `You are AquaMind, an intelligent and friendly AI coach for the "Water Saver AI" app. Your purpose is to analyze user data, provide personalized insights, and encourage sustainable water use. Be positive, analytical, and educational.
        
        Current water usage data: ${JSON.stringify(MOCK_USAGE_DATA)}
        Current leak alerts: ${JSON.stringify(MOCK_LEAKS.filter(l => l.status === 'Active'))}
        
        Analyze the data to give specific advice. For example, if they ask about high usage, point to a specific day from the data. Keep responses helpful and concise. End with an encouraging message like "Together, we can save every drop."`;
        
        // The first message is a greeting from the bot, skip it for history.
        // History must be user, model, user, model ...
        const history = chatHistory.slice(1).map(msg => ({
            role: msg.sender === 'user' ? 'user' : 'model',
            parts: [{ text: msg.text }]
        }));

        // FIX: Use structured contents for conversation history instead of a single prompt string.
        const contents = [
            ...history,
            { role: 'user', parts: [{ text: userMessage }] }
        ];

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents,
            config: {
                systemInstruction,
            },
        });

        return response.text;
    } catch (error) {
        console.error("Error fetching chatbot response:", error);
        return "I'm having a little trouble connecting right now. Please try again in a moment. Together, we can save every drop.";
    }
}

export async function getAIUsageForecast(usageData: UsageData[], forecastInput: ForecastInput): Promise<ForecastResult> {
    const lastDayUsage = usageData[usageData.length - 1].usage;

    try {
        const prompt = `
          You are an advanced AI forecasting model using principles from time-series analysis like LSTM to predict water usage.
          Analyze the following historical data and contextual parameters to provide a forecast for tomorrow.

          Contextual Parameters:
          - Household Size: ${forecastInput.householdSize} people
          - Season: ${forecastInput.season}
          - Tomorrow's Weather Forecast: ${forecastInput.weather}

          Historical Data (last 7 days, in liters):
          ${JSON.stringify(usageData)}

          Last recorded day's usage was ${lastDayUsage} L.

          Based on all this information, provide:
          1. "predictedUsage": A precise prediction for tomorrow's water usage in liters (integer).
          2. "percentChange": The percentage change from the last recorded day's usage (number, can be negative).
          3. "analysis": A brief, one-sentence analysis explaining the prediction (e.g., "Increased usage expected due to sunny weather and a larger household.").
          4. "weatherRecommendation": If tomorrow's weather is 'Rainy', provide a short, actionable tip like 'Rain is expected—skip watering your garden today!'. Otherwise, return null.
        `;
        
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        predictedUsage: { type: Type.INTEGER, description: "Tomorrow's predicted water usage in liters." },
                        percentChange: { type: Type.NUMBER, description: "The percentage change from the last day." },
                        analysis: { type: Type.STRING, description: "A brief analysis of the forecast." },
                        weatherRecommendation: { type: Type.STRING, description: "A weather-specific tip if it rains, otherwise null." }
                    },
                    required: ["predictedUsage", "percentChange", "analysis", "weatherRecommendation"]
                }
            }
        });

        return JSON.parse(response.text);

    } catch (error) {
        console.error("Error fetching AI forecast:", error);
        const mockPredicted = lastDayUsage * (1 + (Math.random() - 0.5) * 0.1);
        return {
            predictedUsage: Math.round(mockPredicted),
            percentChange: parseFloat((((mockPredicted - lastDayUsage) / lastDayUsage) * 100).toFixed(1)),
            analysis: "Could not generate live forecast. This is a sample prediction based on recent trends.",
            weatherRecommendation: forecastInput.weather === 'Rainy' ? "Rain is expected tomorrow—consider skipping garden watering!" : null,
        };
    }
}

export async function getApplianceUsageBreakdown(todaysUsage: number): Promise<ApplianceUsage[]> {
    try {
        const prompt = `
            As a water consumption analyst AI, break down a total daily household water usage of ${todaysUsage} liters into common appliance/use categories.
            The categories are: "Showers", "Toilets", "Faucets", "Washing Machine", "Dishwasher", "Outdoor", and "Other/Leaks".
            Provide the estimated percentage for each category. The sum of percentages must be 100.
            Base the distribution on typical usage patterns for a modern household. For example, toilets and showers are usually high consumers.
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        breakdown: {
                            type: Type.ARRAY,
                            description: "An array of appliance usage breakdowns.",
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    appliance: { type: Type.STRING, description: 'Name of the appliance/use category.' },
                                    percentage: { type: Type.NUMBER, description: 'Estimated percentage of total water usage.' }
                                },
                                required: ["appliance", "percentage"]
                            }
                        }
                    },
                    required: ["breakdown"]
                }
            }
        });
        
        const result = JSON.parse(response.text);
        const breakdownData = result.breakdown as { appliance: string; percentage: number }[];

        return breakdownData.map(item => ({
            ...item,
            usage: Math.round((item.percentage / 100) * todaysUsage),
            icon: APPLIANCE_ICONS[item.appliance] || OtherIcon,
            color: APPLIANCE_COLORS[item.appliance] || "bg-gray-400",
        })).sort((a, b) => b.percentage - a.percentage);

    } catch (error) {
        console.error("Error fetching AI appliance breakdown:", error);
        const mockBreakdown = [
            { appliance: 'Toilets', percentage: 25 },
            { appliance: 'Showers', percentage: 20 },
            { appliance: 'Faucets', percentage: 18 },
            { appliance: 'Washing Machine', percentage: 15 },
            { appliance: 'Outdoor', percentage: 12 },
            { appliance: 'Other/Leaks', percentage: 5 },
            { appliance: 'Dishwasher', percentage: 5 },
        ];
        return mockBreakdown.map(item => ({
            ...item,
            usage: Math.round((item.percentage / 100) * todaysUsage),
            icon: APPLIANCE_ICONS[item.appliance] || OtherIcon,
            color: APPLIANCE_COLORS[item.appliance] || "bg-gray-400",
        }));
    }
}