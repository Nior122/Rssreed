import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Rss, Link as LinkIcon, Clock, Code, Check, Copy, Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { generateFeedSchema, type GenerateFeedRequest, type RssFeedResponse } from "@shared/schema";

export default function Home() {
  const [generatedFeed, setGeneratedFeed] = useState<RssFeedResponse | null>(null);
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const form = useForm<GenerateFeedRequest>({
    resolver: zodResolver(generateFeedSchema),
    defaultValues: {
      pageUrl: "",
    },
  });

  const generateMutation = useMutation({
    mutationFn: async (data: GenerateFeedRequest) => {
      const response = await apiRequest("POST", "/api/generate-feed", data);
      return await response.json() as RssFeedResponse;
    },
    onSuccess: (data: RssFeedResponse) => {
      setGeneratedFeed(data);
      toast({
        title: "Feed generated successfully",
        description: `Created RSS feed for ${data.pageTitle}`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to generate feed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (data: GenerateFeedRequest) => {
    generateMutation.mutate(data);
  };

  const copyToClipboard = async () => {
    if (generatedFeed?.feedUrl) {
      await navigator.clipboard.writeText(generatedFeed.feedUrl);
      setCopied(true);
      toast({
        title: "Copied to clipboard",
        description: "RSS feed URL has been copied",
      });
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b h-16 sticky top-0 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 z-50">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 h-full flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Rss className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold">FB RSS</span>
          </div>
          <nav className="hidden md:flex items-center gap-6">
            <a href="#features" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors" data-testid="link-features">
              Features
            </a>
            <a href="#how-it-works" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors" data-testid="link-how-it-works">
              How It Works
            </a>
            <a href="#faq" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors" data-testid="link-faq">
              FAQ
            </a>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="min-h-[60vh] flex items-center justify-center py-16 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <div className="mb-6 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium">
            <Rss className="h-4 w-4" />
            <span>RSS 2.0 Compliant</span>
          </div>
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight mb-6">
            Convert Facebook Pages to RSS Feeds
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground leading-relaxed mb-8">
            Stay updated with your favorite Facebook pages through your RSS reader. 
            No authentication required. Fast, reliable, and always up-to-date.
          </p>
          <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <Check className="h-4 w-4 text-primary" />
            <span>Free forever</span>
            <span className="mx-2">•</span>
            <Check className="h-4 w-4 text-primary" />
            <span>No registration needed</span>
            <span className="mx-2">•</span>
            <Check className="h-4 w-4 text-primary" />
            <span>Works with all RSS readers</span>
          </div>
        </div>
      </section>

      {/* Generator Tool */}
      <section className="py-16 px-4" id="generator">
        <div className="max-w-2xl mx-auto">
          <Card className="p-6 md:p-8">
            <h2 className="text-2xl font-semibold mb-6">Generate RSS Feed</h2>
            
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="pageUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-base font-medium">Facebook Page URL</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder="https://www.facebook.com/yourpage"
                          className="h-12 text-base"
                          disabled={generateMutation.isPending}
                          data-testid="input-page-url"
                        />
                      </FormControl>
                      <FormMessage />
                      <p className="text-sm text-muted-foreground mt-2">
                        Enter the full URL of any public Facebook page
                      </p>
                    </FormItem>
                  )}
                />

                <div className="flex justify-end">
                  <Button
                    type="submit"
                    size="lg"
                    disabled={generateMutation.isPending}
                    className="px-8"
                    data-testid="button-generate"
                  >
                    {generateMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Rss className="mr-2 h-4 w-4" />
                        Generate Feed
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </Form>

            {/* Results Section */}
            {generatedFeed && (
              <div className="mt-8 pt-8 border-t space-y-4">
                <div className="flex items-center gap-2 text-primary" data-testid="status-success">
                  <Check className="h-5 w-5" />
                  <span className="font-semibold">Feed Generated Successfully</span>
                </div>
                
                <div className="space-y-2">
                  <div className="text-sm font-medium text-muted-foreground">Page Title</div>
                  <div className="text-base font-medium" data-testid="text-page-title">{generatedFeed.pageTitle}</div>
                </div>

                <div className="space-y-2">
                  <div className="text-sm font-medium text-muted-foreground">Posts Found</div>
                  <div className="text-base font-medium" data-testid="text-posts-count">{generatedFeed.postsCount}</div>
                </div>

                <div className="space-y-2">
                  <div className="text-sm font-medium text-muted-foreground">RSS Feed URL</div>
                  <div className="flex gap-2">
                    <Input
                      value={generatedFeed.feedUrl}
                      readOnly
                      className="font-mono text-sm"
                      data-testid="input-feed-url"
                    />
                    <Button
                      onClick={copyToClipboard}
                      variant="outline"
                      size="icon"
                      data-testid="button-copy"
                    >
                      {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    </Button>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Copy this URL and add it to your RSS reader
                  </p>
                </div>
              </div>
            )}

            {/* Error State */}
            {generateMutation.isError && (
              <div className="mt-8 pt-8 border-t" data-testid="status-error">
                <div className="flex items-start gap-3 p-4 bg-destructive/10 rounded-md border border-destructive/20">
                  <AlertCircle className="h-5 w-5 text-destructive mt-0.5" />
                  <div>
                    <div className="font-semibold text-destructive">Error</div>
                    <div className="text-sm text-muted-foreground mt-1" data-testid="text-error-message">
                      {generateMutation.error?.message || "Failed to generate feed. Please check the URL and try again."}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </Card>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4 bg-muted/30" id="features">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-semibold mb-4">Why Choose FB RSS?</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              A simple, reliable solution to follow Facebook pages without being on Facebook
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="p-6">
              <div className="h-12 w-12 rounded-md bg-primary/10 flex items-center justify-center mb-4">
                <Rss className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Instant Generation</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                No authentication or registration required. Just paste a Facebook page URL and get your RSS feed instantly.
              </p>
            </Card>

            <Card className="p-6">
              <div className="h-12 w-12 rounded-md bg-primary/10 flex items-center justify-center mb-4">
                <Clock className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Always Fresh</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Auto-updating feeds with smart caching ensure you get the latest posts while maintaining fast performance.
              </p>
            </Card>

            <Card className="p-6">
              <div className="h-12 w-12 rounded-md bg-primary/10 flex items-center justify-center mb-4">
                <Code className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">RSS 2.0 Compliant</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Works seamlessly with all RSS readers including Feedly, Inoreader, NewsBlur, and more.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-16 px-4" id="how-it-works">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-semibold mb-4">How It Works</h2>
            <p className="text-lg text-muted-foreground">
              Get your RSS feed in three simple steps
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
            <div className="space-y-8">
              <div className="flex gap-4">
                <div className="flex-shrink-0 h-10 w-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-lg">
                  1
                </div>
                <div>
                  <h3 className="text-base font-medium mb-2">Find the Facebook Page</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Navigate to any public Facebook page and copy its URL from your browser's address bar.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-shrink-0 h-10 w-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-lg">
                  2
                </div>
                <div>
                  <h3 className="text-base font-medium mb-2">Generate the Feed</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Paste the URL into the generator above and click "Generate Feed". Your RSS feed will be created instantly.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-shrink-0 h-10 w-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-lg">
                  3
                </div>
                <div>
                  <h3 className="text-base font-medium mb-2">Add to Your RSS Reader</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Copy the generated RSS feed URL and add it to your favorite RSS reader. You'll now receive updates automatically.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-card border rounded-md p-6">
              <div className="text-sm font-medium text-muted-foreground mb-3">Example Feed URL</div>
              <div className="bg-muted/50 rounded-md p-4 font-mono text-sm break-all text-muted-foreground">
                https://your-app.replit.app/api/feed/123456789
              </div>
              <div className="mt-6 space-y-3">
                <div className="text-sm font-medium">Compatible RSS Readers</div>
                <div className="flex flex-wrap gap-2">
                  <span className="px-3 py-1 bg-muted rounded-md text-sm">Feedly</span>
                  <span className="px-3 py-1 bg-muted rounded-md text-sm">Inoreader</span>
                  <span className="px-3 py-1 bg-muted rounded-md text-sm">NewsBlur</span>
                  <span className="px-3 py-1 bg-muted rounded-md text-sm">The Old Reader</span>
                  <span className="px-3 py-1 bg-muted rounded-md text-sm">NetNewsWire</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 px-4 bg-muted/30" id="faq">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-semibold mb-4">Frequently Asked Questions</h2>
          </div>

          <div className="space-y-4">
            <Card className="p-6">
              <h3 className="font-semibold mb-2">Do I need a Facebook account?</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                No! This service works with public Facebook pages and doesn't require any authentication or Facebook account.
              </p>
            </Card>

            <Card className="p-6">
              <h3 className="font-semibold mb-2">How often are feeds updated?</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Feeds are cached for performance but automatically refresh to show new posts. Your RSS reader will check for updates based on its own schedule.
              </p>
            </Card>

            <Card className="p-6">
              <h3 className="font-semibold mb-2">Can I use this for private pages or groups?</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Currently, this service only works with public Facebook pages. Private pages and groups are not accessible without authentication.
              </p>
            </Card>

            <Card className="p-6">
              <h3 className="font-semibold mb-2">Is this service free?</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Yes, completely free! Generate as many RSS feeds as you need without any limits or registration.
              </p>
            </Card>

            <Card className="p-6">
              <h3 className="font-semibold mb-2">What if the feed stops working?</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                If a feed stops updating, try regenerating it. Facebook page IDs can change, and regenerating creates a fresh feed with the current ID.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 border-t">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
            <div>
              <h4 className="font-semibold mb-3 text-sm">Product</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#features" className="hover:text-foreground transition-colors" data-testid="link-footer-features">Features</a></li>
                <li><a href="#how-it-works" className="hover:text-foreground transition-colors" data-testid="link-footer-how-it-works">How It Works</a></li>
                <li><a href="#faq" className="hover:text-foreground transition-colors" data-testid="link-footer-faq">FAQ</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-3 text-sm">Resources</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground transition-colors" data-testid="link-documentation">Documentation</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors" data-testid="link-api-reference">API Reference</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors" data-testid="link-support">Support</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-3 text-sm">Legal</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground transition-colors" data-testid="link-privacy-policy">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors" data-testid="link-terms-of-service">Terms of Service</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-3 text-sm">Connect</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground transition-colors" data-testid="link-github">GitHub</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors" data-testid="link-twitter">Twitter</a></li>
              </ul>
            </div>
          </div>
          <div className="pt-8 border-t text-center text-sm text-muted-foreground">
            <p>© 2024 FB RSS. Built with care for the RSS community.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
