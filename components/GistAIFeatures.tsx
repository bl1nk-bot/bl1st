"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface GistAIFeaturesProps {
  gistId: string;
  code: string;
}

export default function GistAIFeatures({ gistId, code }: GistAIFeaturesProps) {
  const [explanation, setExplanation] = useState<string | null>(null);
  const [refactoredCode, setRefactoredCode] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<any>(null);
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const explainCode = async () => {
    setLoading('explain');
    setError(null);
    
    try {
      // In a real implementation, this would call an AI service
      // For now, we'll simulate with a mock response
      await new Promise(resolve => setTimeout(resolve, 1000));
      setExplanation(`This code appears to be a ${code.split('\n')[0].substring(0, 20)}... snippet. It performs basic operations and follows standard conventions.`);
    } catch (err) {
      setError('Failed to explain code');
      console.error('Error explaining code:', err);
    } finally {
      setLoading(null);
    }
  };

  const refactorCode = async () => {
    setLoading('refactor');
    setError(null);
    
    try {
      // In a real implementation, this would call an AI service
      // For now, we'll simulate with a mock response
      await new Promise(resolve => setTimeout(resolve, 1500));
      setRefactoredCode(`// Refactored version of the code\n${code}\n\n// Added comments for clarity\nconsole.log('Refactored successfully');`);
    } catch (err) {
      setError('Failed to refactor code');
      console.error('Error refactoring code:', err);
    } finally {
      setLoading(null);
    }
  };

  const analyzeCode = async () => {
    setLoading('analyze');
    setError(null);
    
    try {
      // In a real implementation, this would call an AI service
      // For now, we'll simulate with a mock response
      await new Promise(resolve => setTimeout(resolve, 1200));
      setAnalysis({
        complexity: 'Medium',
        suggestions: ['Consider adding input validation', 'Extract this function into a separate module'],
        potentialBugs: ['Possible null reference on line 15']
      });
    } catch (err) {
      setError('Failed to analyze code');
      console.error('Error analyzing code:', err);
    } finally {
      setLoading(null);
    }
  };

  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle>AI Assistant</CardTitle>
        <CardDescription>Get AI-powered insights about this code</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Button 
              onClick={explainCode} 
              disabled={loading === 'explain'}
              variant="outline"
              size="sm"
            >
              {loading === 'explain' ? 'Explaining...' : 'Explain Code'}
            </Button>
            <Button 
              onClick={refactorCode} 
              disabled={loading === 'refactor'}
              variant="outline"
              size="sm"
            >
              {loading === 'refactor' ? 'Refactoring...' : 'Refactor'}
            </Button>
            <Button 
              onClick={analyzeCode} 
              disabled={loading === 'analyze'}
              variant="outline"
              size="sm"
            >
              {loading === 'analyze' ? 'Analyzing...' : 'Analyze'}
            </Button>
          </div>

          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/30 rounded text-red-500 text-sm">
              {error}
            </div>
          )}

          {explanation && (
            <div className="p-3 bg-blue-500/10 border border-blue-500/30 rounded text-sm">
              <h4 className="font-semibold mb-1">Explanation:</h4>
              <p>{explanation}</p>
            </div>
          )}

          {refactoredCode && (
            <div className="p-3 bg-green-500/10 border border-green-500/30 rounded text-sm">
              <h4 className="font-semibold mb-1">Refactored Code:</h4>
              <pre className="whitespace-pre-wrap overflow-x-auto text-xs p-2 bg-black/10 rounded">
                {refactoredCode}
              </pre>
            </div>
          )}

          {analysis && (
            <div className="p-3 bg-purple-500/10 border border-purple-500/30 rounded text-sm">
              <h4 className="font-semibold mb-1">Analysis:</h4>
              <div className="space-y-2">
                <div>
                  <span className="font-medium">Complexity:</span> {analysis.complexity}
                </div>
                {analysis.suggestions && analysis.suggestions.length > 0 && (
                  <div>
                    <span className="font-medium">Suggestions:</span>
                    <ul className="list-disc pl-5 mt-1">
                      {analysis.suggestions.map((suggestion: string, idx: number) => (
                        <li key={idx}>{suggestion}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {analysis.potentialBugs && analysis.potentialBugs.length > 0 && (
                  <div>
                    <span className="font-medium">Potential Issues:</span>
                    <ul className="list-disc pl-5 mt-1">
                      {analysis.potentialBugs.map((bug: string, idx: number) => (
                        <li key={idx}>{bug}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}