import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Trophy, TrendingUp, Target } from "lucide-react"

export default function Leaderboard() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Global Leaderboard</h1>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5" />
              Coming Soon
            </CardTitle>
            <CardDescription>Global prediction leaderboard across all competitions</CardDescription>
          </CardHeader>
          <CardContent className="py-12 text-center">
            <div className="max-w-md mx-auto space-y-4">
              <div className="h-16 w-16 mx-auto bg-muted rounded-full flex items-center justify-center">
                <Target className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-medium">Global Rankings Coming Soon</h3>
              <p className="text-muted-foreground">
                We're working on a global leaderboard that will show the best predictors across all competitions. For
                now, check your ranking within individual competitions!
              </p>
              <div className="pt-4">
                <Badge variant="secondary" className="gap-1">
                  <TrendingUp className="h-3 w-3" />
                  Feature in Development
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>How Rankings Work</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h4 className="font-medium">Scoring System</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Correct winner prediction</span>
                    <span className="font-medium">3 points</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Correct set score (per set)</span>
                    <span className="font-medium">2 points</span>
                  </div>
                  <div className="flex justify-between border-t pt-2">
                    <span>Perfect prediction (4 sets)</span>
                    <span className="font-medium text-primary">11 points</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-medium">Competition Types</h4>
                <div className="space-y-2 text-sm text-muted-foreground">
                  <p>
                    • <strong>Private Competitions:</strong> Compete with friends using invite codes
                  </p>
                  <p>
                    • <strong>Public Competitions:</strong> Join open competitions with anyone
                  </p>
                  <p>
                    • <strong>Weekly Matches:</strong> Predict weekend volleyball matches
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
