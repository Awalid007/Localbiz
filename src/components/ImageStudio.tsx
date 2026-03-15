import React, { useState } from 'react';
import { Image as ImageIcon, Loader2, Wand2, Download, Search } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';

export default function ImageStudio() {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [usePro, setUsePro] = useState(false);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || loading) return;

    setLoading(true);
    setError(null);
    setImageUrl(null);

    try {
      // Check for user-selected API key for image models
      // @ts-ignore
      if (window.aistudio && !(await window.aistudio.hasSelectedApiKey())) {
        // @ts-ignore
        await window.aistudio.openSelectKey();
      }

      // @ts-ignore
      const apiKey = process.env.API_KEY || import.meta.env.VITE_GEMINI_API_KEY || process.env.GEMINI_API_KEY;
      const ai = new GoogleGenAI({ apiKey });
      
      const model = usePro ? 'gemini-3-pro-image-preview' : 'gemini-3.1-flash-image-preview';
      
      const response = await ai.models.generateContent({
        model,
        contents: {
          parts: [{ text: prompt }]
        },
        config: {
          imageConfig: {
            aspectRatio: "1:1",
            imageSize: "1K"
          },
          tools: usePro ? [{ googleSearch: { searchTypes: { webSearch: {} } } }] : [{ googleSearch: { searchTypes: { webSearch: {}, imageSearch: {} } } }]
        }
      });

      let foundImage = false;
      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          const base64EncodeString = part.inlineData.data;
          setImageUrl(`data:image/png;base64,${base64EncodeString}`);
          foundImage = true;
          break;
        }
      }

      if (!foundImage) {
        throw new Error("No image was generated. Please try a different prompt.");
      }
    } catch (err: any) {
      console.error("Image generation error:", err);
      // Handle race condition error
      if (err.message && err.message.includes("Requested entity was not found")) {
        // @ts-ignore
        if (window.aistudio) {
          // @ts-ignore
          await window.aistudio.openSelectKey();
        }
        setError("Please select a valid API key and try again.");
      } else {
        setError(err.message || "Failed to generate image.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="p-6 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center">
            <Wand2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">AI Image Studio</h2>
            <p className="text-sm text-slate-500">Generate marketing assets for your leads</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-lg">
          <button
            onClick={() => setUsePro(false)}
            className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all ${!usePro ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Fast (Flash)
          </button>
          <button
            onClick={() => setUsePro(true)}
            className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all ${usePro ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Pro (High Quality)
          </button>
        </div>
      </div>

      <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <form onSubmit={handleGenerate} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Describe the image you want
              </label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="A modern, professional website mockup for a local dental clinic, bright lighting, clean design..."
                className="w-full h-32 p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all resize-none"
                disabled={loading}
              />
            </div>

            {error && (
              <div className="p-4 bg-red-50 text-red-600 rounded-xl text-sm border border-red-100">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={!prompt.trim() || loading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Wand2 className="w-5 h-5" />
                  Generate Image
                </>
              )}
            </button>
          </form>

          <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
            <h3 className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
              <Search className="w-4 h-4 text-indigo-500" />
              Pro Tip
            </h3>
            <p className="text-sm text-slate-600">
              Be specific about the style, lighting, and subject. For example: "A clean, modern logo for a landscaping company, vector art, green and gold colors, minimalist."
            </p>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 p-4 min-h-[400px]">
          {loading ? (
            <div className="flex flex-col items-center text-slate-400 space-y-4">
              <Loader2 className="w-12 h-12 animate-spin text-indigo-500" />
              <p className="font-medium animate-pulse">Creating your masterpiece...</p>
            </div>
          ) : imageUrl ? (
            <div className="relative group w-full h-full flex items-center justify-center">
              <img 
                src={imageUrl} 
                alt="Generated" 
                className="max-w-full max-h-[500px] object-contain rounded-xl shadow-md"
                referrerPolicy="no-referrer"
              />
              <a
                href={imageUrl}
                download="generated-image.png"
                className="absolute bottom-4 right-4 bg-white/90 backdrop-blur-sm p-3 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white text-slate-700 hover:text-indigo-600"
                title="Download Image"
              >
                <Download className="w-5 h-5" />
              </a>
            </div>
          ) : (
            <div className="flex flex-col items-center text-slate-400 space-y-4">
              <ImageIcon className="w-16 h-16 opacity-50" />
              <p className="font-medium">Your generated image will appear here</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
