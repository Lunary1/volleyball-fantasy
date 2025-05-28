"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { useAuth } from "@/components/auth-provider"
import { getSupabaseBrowserClient } from "@/lib/supabase"
import { getCurrentWeekendRange, formatWeekendRange } from "@/lib/date-utils"
import { CompetitionChat } from "@/components/competition-chat"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Skeleton } from "@/components/ui/skeleton"
import { ArrowLeft, Trophy, Copy, Check, Target, Calendar } from "lucide-react"
import Link from "next/link"
import ProtectedRoute from "@/components/protected-route"

type Competition = {
  id: number
  name: string
  description: string | null
  creator_id: string
  invite_code: string
  is_public: boolean
  max_participants: number
  season: string
  created_at: string
}

type Participant = {
  id: number
  user_id: string
  total_points: number
  joined_at: string
  username: string
  avatar_url: string | null
}

type Match = {
  id: number
  match_date: string
  home_team: { id: number; name: string; logo_url: string | null }
  away_team: { id: number; name: string; logo_url: string | null }
  home_score: number
  away_score: number
  home_sets: number[] | null
  away_sets: number[] | null
  status: string
  location: string
  user_prediction?: {
    predicted_winner_id: number
    predicted_home_sets: number[] | null
    predicted_away_sets: number[] | null
    points_earned: number
  }
}

export default function CompetitionDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { user } = useAuth()
  const [competition, setCompetition] = useState<Competition | null>(null)
  const [participants, setParticipants] = useState<Participant[]>([])
  const [matches, setMatches] = useState<Match[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [copiedCode, setCopiedCode] = useState(false)
  const [activeTab, setActiveTab] = useState("predictions")
  const supabase = getSupabaseBrowserClient()

  const competitionId = Number.parseInt(params.id as string)

  useEffect(() => {
    if (user && competitionId) {
      fetchCompetitionData()
    }
  }, [user, competitionId])

  const fetchCompetitionData = async () => {
    setIsLoading(true)
    try {
      // Fetch competition details
      const { data: competitionData, error: competitionError } = await supabase
        .from("competitions")
        .select("*")
        .eq("id", competitionId)
        .single()

      if (competitionError) throw competitionError
      setCompetition(competitionData)

      // Fetch participants with user details
      const { data: participantsData, error: participantsError } = await supabase
        .from("competition_participants")
        .select("*")
        .eq("competition_id", competitionId)
        .order("total_points", { ascending: false })

      if (participantsError) throw participantsError

      // Fetch user details separately
      const userIds = participantsData.map((p) => p.user_id)
      const { data: usersData } = await supabase.from("users").select("id, username, avatar_url").in("id", userIds)

      const transformedParticipants: Participant[] = participantsData.map((p) => {
        const user = usersData?.find((u) => u.id === p.user_id)
        return {
          id: p.id,
          user_id: p.user_id,
          total_points: p.total_points,
          joined_at: p.joined_at,
          username: user?.username || "Unknown",
          avatar_url: user?.avatar_url || null,
        }
      })

      setParticipants(transformedParticipants)

      // Get current weekend range
      const { start, end } = getCurrentWeekendRange()

      // Fetch current weekend matches with user predictions
      const { data: matchesData, error: matchesError } = await supabase
        .from("matches")
        .select(`
          id,
          match_date,
          home_score,
          away_score,
          home_sets,
          away_sets,
          status,
          location,
          home_team_id,
          away_team_id
        `)
        .gte("match_date", start.toISOString())
        .lte("match_date", end.toISOString())
        .order("match_date", { ascending: true })

      if (matchesError) throw matchesError

      // Fetch team details separately
      const teamIds = [
        ...new Set([...matchesData.map((m) => m.home_team_id), ...matchesData.map((m) => m.away_team_id)]),
      ]

      const { data: teamsData } = await supabase.from("clubs").select("id, name, logo_url").in("id", teamIds)

      // Fetch user predictions for these matches
      const matchIds = matchesData.map((m) => m.id)
      const { data: predictionsData } = await supabase
        .from("match_predictions")
        .select("*")
        .eq("competition_id", competitionId)
        .eq("user_id", user?.id)
        .in("match_id", matchIds)

      // Combine matches with predictions and team data
      const transformedMatches: Match[] = matchesData.map((match) => {
        const homeTeam = teamsData?.find((t) => t.id === match.home_team_id)
        const awayTeam = teamsData?.find((t) => t.id === match.away_team_id)
        const prediction = predictionsData?.find((p) => p.match_id === match.id)

        return {
          id: match.id,
          match_date: match.match_date,
          home_team: {
            id: match.home_team_id,
            name: homeTeam?.name || "Unknown Team",
            logo_url: homeTeam?.logo_url || null,
          },
          away_team: {
            id: match.away_team_id,
            name: awayTeam?.name || "Unknown Team",
            logo_url: awayTeam?.logo_url || null,
          },
          home_score: match.home_score,
          away_score: match.away_score,
          home_sets: match.home_sets,
          away_sets: match.away_sets,
          status: match.status,
          location: match.location,
          user_prediction: prediction
            ? {
                predicted_winner_id: prediction.predicted_winner_id,
                predicted_home_sets: prediction.predicted_home_sets,
                predicted_away_sets: prediction.predicted_away_sets,
                points_earned: prediction.points_earned,
              }
            : undefined,
        }
      })

      setMatches(transformedMatches)
    } catch (error) {
      console.error("Error fetching competition data:", error)
      router.push("/competitions")
    } finally {
      setIsLoading(false)
    }
  }

  const copyInviteCode = async () => {
    if (!competition) return
    try {
      await navigator.clipboard.writeText(competition.invite_code)
      setCopiedCode(true)
      setTimeout(() => setCopiedCode(false), 2000)
    } catch (error) {
      console.error("Failed to copy:", error)
    }
  }

  const makePrediction = async (matchId: number, winnerId: number) => {
    try {
      const { error } = await supabase.from("match_predictions").upsert({
        competition_id: competitionId,
        user_id: user?.id!,
        match_id: matchId,
        predicted_winner_id: winnerId,
      })

      if (error) throw error

      // Refresh matches to show updated prediction
      fetchCompetitionData()
    } catch (error) {
      console.error("Error making prediction:", error)
    }
  }

  if (isLoading) {
    return (
      <ProtectedRoute>
        <div className="max-w-6xl mx-auto">
          <Skeleton className="h-8 w-48 mb-8" />
          <div className="grid gap-6">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        </div>
      </ProtectedRoute>
    )
  }

  if (!competition) {
    return (
      <ProtectedRoute>
        <div className="max-w-6xl mx-auto text-center py-12">
          <h1 className="text-2xl font-bold mb-4">Competition not found</h1>
          <Button asChild>
            <Link href="/competitions">Back to Competitions</Link>
          </Button>
        </div>
      </ProtectedRoute>
    )
  }

  return (
    <ProtectedRoute>
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/competitions">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div className="flex-1">
            <h1 className="text-3xl font-bold">{competition.name}</h1>
            <p className="text-muted-foreground">
              {competition.description || "Predict match winners and compete with friends!"}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <code className="px-3 py-2 bg-muted rounded text-sm font-mono">{competition.invite_code}</code>
            <Button variant="ghost" size="icon" onClick={copyInviteCode}>
              {copiedCode ? <Check className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4" />}
            </Button>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full max-w-lg grid-cols-3 mb-6">
            <TabsTrigger value="predictions">Predictions</TabsTrigger>
            <TabsTrigger value="leaderboard">Leaderboard</TabsTrigger>
            <TabsTrigger value="chat">Chat</TabsTrigger>
          </TabsList>

          <TabsContent value="predictions" className="mt-0">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5" />
                    This Weekend's Matches
                  </CardTitle>
                  <CardDescription className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    {formatWeekendRange()} • Make your predictions before matches start
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {matches.length > 0 ? (
                      matches.map((match) => (
                        <MatchPredictionCard
                          key={match.id}
                          match={match}
                          onPredict={(winnerId) => makePrediction(match.id, winnerId)}
                        />
                      ))
                    ) : (
                      <div className="text-center py-8">
                        <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                        <p className="text-muted-foreground mb-2">No matches scheduled for this weekend</p>
                        <p className="text-sm text-muted-foreground">
                          Check back later or wait for the next weekend's fixtures
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="leaderboard" className="mt-0">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="h-5 w-5" />
                  Leaderboard
                </CardTitle>
                <CardDescription>{participants.length} participants</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {participants.map((participant, index) => (
                    <div key={participant.id} className="flex items-center justify-between p-3 rounded-lg border">
                      <div className="flex items-center gap-3">
                        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-muted text-sm font-medium">
                          {index + 1}
                        </div>
                        <Avatar>
                          <AvatarImage src={participant.avatar_url || ""} alt={participant.username} />
                          <AvatarFallback>{participant.username.substring(0, 2).toUpperCase()}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{participant.username}</p>
                          <p className="text-xs text-muted-foreground">
                            Joined {new Date(participant.joined_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold">{participant.total_points}</div>
                        <div className="text-xs text-muted-foreground">points</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="chat" className="mt-0">
            <CompetitionChat competitionId={competitionId} competitionName={competition.name} />
          </TabsContent>
        </Tabs>
      </div>
    </ProtectedRoute>
  )
}

function MatchPredictionCard({
  match,
  onPredict,
}: {
  match: Match
  onPredict: (winnerId: number) => void
}) {
  const matchDate = new Date(match.match_date)
  const isPastMatch = matchDate < new Date()
  const hasPrediction = !!match.user_prediction

  return (
    <div className="border rounded-lg p-4">
      <div className="flex justify-between items-center mb-4">
        <div className="text-sm text-muted-foreground">
          {matchDate.toLocaleDateString()} at {matchDate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
        </div>
        <Badge
          variant={match.status === "live" ? "destructive" : match.status === "finished" ? "outline" : "secondary"}
        >
          {match.status === "live" ? "LIVE" : match.status === "finished" ? "Final" : "Scheduled"}
        </Badge>
      </div>

      <div className="grid grid-cols-3 gap-4 items-center">
        <Button
          variant={match.user_prediction?.predicted_winner_id === match.home_team.id ? "default" : "outline"}
          className="h-auto p-4 flex flex-col items-center gap-2"
          onClick={() => onPredict(match.home_team.id)}
          disabled={isPastMatch || match.status !== "scheduled"}
        >
          <Avatar className="h-12 w-12">
            <AvatarImage src={match.home_team.logo_url || "/placeholder.svg"} alt={match.home_team.name} />
            <AvatarFallback>{match.home_team.name.substring(0, 2)}</AvatarFallback>
          </Avatar>
          <span className="text-sm font-medium text-center">{match.home_team.name}</span>
        </Button>

        <div className="text-center">
          <div className="text-2xl font-bold">VS</div>
          {hasPrediction && (
            <div className="text-xs text-muted-foreground mt-1">
              {match.user_prediction?.points_earned || 0} pts earned
            </div>
          )}
        </div>

        <Button
          variant={match.user_prediction?.predicted_winner_id === match.away_team.id ? "default" : "outline"}
          className="h-auto p-4 flex flex-col items-center gap-2"
          onClick={() => onPredict(match.away_team.id)}
          disabled={isPastMatch || match.status !== "scheduled"}
        >
          <Avatar className="h-12 w-12">
            <AvatarImage src={match.away_team.logo_url || "/placeholder.svg"} alt={match.away_team.name} />
            <AvatarFallback>{match.away_team.name.substring(0, 2)}</AvatarFallback>
          </Avatar>
          <span className="text-sm font-medium text-center">{match.away_team.name}</span>
        </Button>
      </div>

      <div className="mt-4 text-center text-sm text-muted-foreground">
        {isPastMatch
          ? "Predictions closed"
          : hasPrediction
            ? "Prediction made! You can change it until the match starts."
            : "Click on a team to predict the winner"}
      </div>
    </div>
  )
}
