import type React from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Trophy, ArrowRight, Target, Users, Zap } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { MatchUpdateCountdown } from "@/components/match-update-countdown"

export default function Home() {
  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="py-12 md:py-20">
        <div className="grid md:grid-cols-2 gap-8 items-center">
          <div className="space-y-6">
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight">Volleyball Match Predictions</h1>
            <p className="text-xl text-muted-foreground">
              Predict the winners of Belgian volleyball matches and compete with friends in weekly prediction leagues.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button size="lg" asChild>
                <Link href="/competitions">
                  Start Predicting
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/login">Login</Link>
              </Button>
            </div>
          </div>
          <div className="relative h-[300px] md:h-[400px] rounded-lg overflow-hidden">
            <Image
              src="/placeholder.svg?height=400&width=600"
              alt="Volleyball players in action"
              fill
              className="object-cover"
              priority
            />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section>
        <h2 className="text-3xl font-bold mb-8 text-center">How It Works</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <FeatureCard
            icon={<Zap className="h-10 w-10" />}
            title="Create Competitions"
            description="Start a prediction league with friends using a simple invite code"
            href="/competitions"
          />
          <FeatureCard
            icon={<Target className="h-10 w-10" />}
            title="Make Predictions"
            description="Predict match winners and exact set scores for bonus points"
            href="/competitions"
          />
          <FeatureCard
            icon={<Trophy className="h-10 w-10" />}
            title="Compete & Win"
            description="Climb the leaderboard and prove you're the best predictor"
            href="/leaderboard"
          />
        </div>
      </section>

      {/* Scoring System */}
      <section>
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold mb-8 text-center">Scoring System</h2>
          <div className="grid md:grid-cols-2 gap-8">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5 text-green-600" />
                  Basic Prediction
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-600 mb-2">3 Points</div>
                <p className="text-muted-foreground">Correctly predict which team wins the match</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="h-5 w-5 text-yellow-600" />
                  Set Score Bonus
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-yellow-600 mb-2">+2 Points</div>
                <p className="text-muted-foreground">Per set when you predict the exact set scores</p>
              </CardContent>
            </Card>
          </div>

          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Example Scoring</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                  <span>Predict Team A wins (correct)</span>
                  <span className="font-bold text-green-600">+3 points</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                  <span>Predict exact sets: 25-20, 23-25, 25-18, 25-22 (all correct)</span>
                  <span className="font-bold text-yellow-600">+8 points (2×4 sets)</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-primary/10 rounded-lg border-2 border-primary">
                  <span className="font-medium">Total for perfect prediction</span>
                  <span className="font-bold text-2xl text-primary">11 points</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Match Update Timer */}
      <section>
        <div className="max-w-2xl mx-auto">
          <h2 className="text-3xl font-bold mb-8 text-center">Weekly Match Updates</h2>
          <MatchUpdateCountdown />
        </div>
      </section>

      {/* Additional Features */}
      <section>
        <h2 className="text-3xl font-bold mb-8 text-center">More Features</h2>
        <div className="max-w-md mx-auto">
          <FeatureCard
            icon={<Users className="h-10 w-10" />}
            title="Global Leaderboard"
            description="See how you rank against all prediction masters across competitions"
            href="/leaderboard"
          />
        </div>
      </section>

      {/* Season Timeline */}
      <section>
        <h2 className="text-3xl font-bold mb-8 text-center">Season 2025-2026</h2>
        <div className="max-w-4xl mx-auto">
          <div className="relative">
            <div className="absolute left-1/2 transform -translate-x-1/2 h-full w-1 bg-border"></div>
            <div className="grid gap-8 relative">
              <TimelineItem
                date="September 15, 2025"
                title="Season Start"
                description="The Belgian volleyball competition 2025-2026 officially begins"
                side="left"
              />
              <TimelineItem
                date="October 1, 2025"
                title="Predictions Open"
                description="Start making predictions and competing with friends"
                side="right"
              />
              <TimelineItem
                date="January 15, 2026"
                title="Mid-Season"
                description="Halfway point with exciting playoff predictions"
                side="left"
              />
              <TimelineItem
                date="May 10, 2026"
                title="Season Finals"
                description="Championship matches with the highest stakes"
                side="right"
              />
              <TimelineItem
                date="May 20, 2026"
                title="Prediction Champions"
                description="Winners announced and bragging rights awarded"
                side="left"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

function TimelineItem({
  date,
  title,
  description,
  side,
}: {
  date: string
  title: string
  description: string
  side: "left" | "right"
}) {
  return (
    <div className={`flex items-center gap-4 md:gap-8 ${side === "right" ? "md:flex-row-reverse" : ""}`}>
      <div className={`flex-1 ${side === "right" ? "md:text-right" : ""}`}>
        <Card className="p-4">
          <p className="text-sm text-muted-foreground mb-1">{date}</p>
          <h3 className="font-medium mb-2">{title}</h3>
          <p className="text-muted-foreground text-sm">{description}</p>
        </Card>
      </div>
      <div className="relative z-10 flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground">
        <div className="w-3 h-3 rounded-full bg-background"></div>
      </div>
      <div className="flex-1 hidden md:block"></div>
    </div>
  )
}

function FeatureCard({
  icon,
  title,
  description,
  href,
}: {
  icon: React.ReactNode
  title: string
  description: string
  href: string
}) {
  return (
    <Card className="h-full hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="text-primary">{icon}</div>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <CardDescription>{description}</CardDescription>
      </CardContent>
      <CardFooter>
        <Button variant="ghost" asChild className="w-full">
          <Link href={href}>
            Learn more
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  )
}
