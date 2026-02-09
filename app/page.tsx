import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center rounded-full bg-muted px-4 py-1 text-sm font-medium mb-8">
            <span className="h-2 w-2 rounded-full bg-green-500 mr-2"></span>
            <span>Currently in development</span>
          </div>
          
          <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent mb-6">
            Intelligent Code Collaboration
          </h1>
          
          <p className="text-xl text-muted-foreground mb-12 max-w-2xl mx-auto">
            A modern platform for sharing, organizing, and understanding code snippets with AI-powered insights and collaborative features.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <Button asChild size="lg" className="px-8 py-6 text-base">
              <Link href="/gists">Browse Gists</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="px-8 py-6 text-base">
              <Link href="/gists/new">Create New Gist</Link>
            </Button>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>AI-Powered Insights</CardTitle>
              <CardDescription>Get explanations, refactoring suggestions, and issue detection powered by AI</CardDescription>
            </CardHeader>
            <CardContent>
              <p>Understand complex code snippets with AI-assisted explanations and analysis.</p>
            </CardContent>
          </Card>
          
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Smart Organization</CardTitle>
              <CardDescription>Tag, collect, and search your code snippets intelligently</CardDescription>
            </CardHeader>
            <CardContent>
              <p>Organize your gists with collections, tags, and powerful search functionality.</p>
            </CardContent>
          </Card>
          
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Collaborative Features</CardTitle>
              <CardDescription>Discuss, comment, and share code with your team</CardDescription>
            </CardHeader>
            <CardContent>
              <p>Enable team collaboration with comments, favorites, and shareable embeds.</p>
            </CardContent>
          </Card>
        </div>
        
        <div className="text-center">
          <h2 className="text-2xl font-semibold mb-4">Ready to get started?</h2>
          <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
            Join thousands of developers who use our platform to organize, understand, and collaborate on code snippets.
          </p>
          <Button asChild size="lg">
            <Link href="/gists">Explore Gists</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
