import { GoogleGenAI } from "@google/genai";
import { BusinessLead } from "../types";

export async function searchLocalBusinesses(
  businessType: string,
  location: string,
  count: number,
  userCoords?: { latitude: number; longitude: number }
): Promise<BusinessLead[]> {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  
  const prompt = `Find ${count} local ${businessType} in ${location}. 
  For each business, provide a deep audit in this JSON format:
  {
    "name": "Business Name",
    "phone": "Phone Number",
    "email": "Contact Email",
    "website": "Official Website URL",
    "address": "Full Address",
    "rating": number,
    "reviews": number,
    "healthScore": { 
      "mobileFriendly": boolean, 
      "loadingSpeed": "Fast/Average/Slow", 
      "hasSSL": boolean, 
      "modernDesign": boolean, 
      "overallScore": 0-100 
    },
    "missingFeatures": ["Online Booking", "Click-to-Call", etc.],
    "isPayingAds": boolean,
    "socialMedia": { "facebook": "URL", "instagram": "URL", "tiktok": "URL" },
    "competitorGap": [{ "competitorName": "Name", "advantage": "Why they are better" }]
  }
  
  IMPORTANT: Return ONLY the JSON array. Use Google Maps and Search to be accurate. If no businesses found, return [].`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are a lead generation expert. You always respond with valid JSON arrays and nothing else.",
        tools: [{ googleMaps: {} }, { googleSearch: {} }],
        toolConfig: {
          retrievalConfig: {
            latLng: userCoords ? {
              latitude: userCoords.latitude,
              longitude: userCoords.longitude
            } : undefined
          }
        },
      },
    });

    const text = response.text;
    if (!text) throw new Error("AI returned an empty response.");
    
    try {
      // Find all JSON arrays in the text
      const arrayMatches = Array.from(text.matchAll(/\[\s*\{[\s\S]*?\}\s*\]/g));
      
      if (arrayMatches.length === 0) {
        // Fallback to the old method if regex fails
        const firstBracket = text.indexOf('[');
        const lastBracket = text.lastIndexOf(']');
        if (firstBracket === -1 || lastBracket === -1) {
          console.error("No JSON array found in response:", text);
          throw new Error("The AI failed to generate a valid list of leads. Please try again.");
        }
        const jsonString = text.substring(firstBracket, lastBracket + 1);
        const data = JSON.parse(jsonString);
        return processLeads(data);
      }
      
      // Take the last match as it's usually the most complete one
      const lastMatch = arrayMatches[arrayMatches.length - 1][0];
      const data = JSON.parse(lastMatch);
      return processLeads(data);
    } catch (e: any) {
      console.error("Failed to parse JSON response. Raw text:", text);
      throw new Error(e.message || "Failed to process business leads.");
    }
  } catch (error) {
    console.error("Error searching businesses:", error);
    throw error;
  }
}

function processLeads(data: any): BusinessLead[] {
  if (!Array.isArray(data)) return [];
  
  // Deduplicate by name and address to avoid React key issues and redundant data
  const seen = new Set<string>();
  return data.filter(lead => {
    const identifier = `${lead.name}-${lead.address}`.toLowerCase();
    if (seen.has(identifier)) return false;
    seen.add(identifier);
    return true;
  }).map(lead => ({
    ...lead,
    // Ensure nested arrays are also unique
    missingFeatures: Array.from(new Set(lead.missingFeatures || [])),
    competitorGap: (lead.competitorGap || []).filter((gap: any, index: number, self: any[]) => 
      index === self.findIndex((t: any) => t.competitorName === gap.competitorName)
    )
  }));
}

export async function generatePitch(lead: BusinessLead): Promise<string> {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  
  const prompt = `Write a highly personalized, professional, and persuasive cold email pitch for this business:
  Business Name: ${lead.name}
  Website: ${lead.website || 'None'}
  Health Score: ${lead.healthScore.overallScore}/100
  Issues: ${[
    !lead.healthScore.mobileFriendly && "Not mobile friendly",
    lead.healthScore.loadingSpeed === 'Slow' && "Slow loading speed",
    !lead.healthScore.hasSSL && "No SSL security",
    !lead.healthScore.modernDesign && "Outdated design",
    ...lead.missingFeatures.map(f => `Missing ${f}`)
  ].filter(Boolean).join(', ')}
  
  The goal is to sell them a new website or specific web improvements. 
  Mention their competitor ${lead.competitorGap[0]?.competitorName || 'others in the area'} has a better online presence.
  Keep it concise, friendly, and focused on how these improvements will bring them more customers.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    return response.text || "Failed to generate pitch.";
  } catch (error) {
    console.error("Error generating pitch:", error);
    return "Error generating pitch.";
  }
}

export async function generateWebsitePrompt(lead: BusinessLead): Promise<string> {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  
  const prompt = `Create a detailed, high-converting website structure and content prompt for a local business:
  Business Name: ${lead.name}
  Industry: ${lead.address} (Extract industry from context)
  Current Issues: ${lead.healthScore.overallScore}/100 Health Score. ${lead.missingFeatures.join(', ')}
  Competitor Advantage to Beat: ${lead.competitorGap[0]?.advantage || 'Standard local competition'}
  
  The output should be a comprehensive prompt that I can give to an AI website builder or a designer. 
  It must include:
  1. A compelling Hero Section headline and subheadline.
  2. A list of essential pages (Home, Services, About, Gallery, Contact, etc.).
  3. Specific features to include (e.g., ${lead.missingFeatures.join(' and ') || 'Online Booking, Click-to-call'}).
  4. Design style recommendations (e.g., "Modern, clean, trustworthy").
  5. A "Why Choose Us" section based on local context.
  
  Format the response as a clear, structured prompt for a website builder.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    return response.text || "Failed to generate website prompt.";
  } catch (error) {
    console.error("Error generating website prompt:", error);
    return "Error generating website prompt.";
  }
}
