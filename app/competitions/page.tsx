"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useAuth } from "@/components/auth-provider"
import { getSupabaseBrowserClient } from "@/lib/supabase"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Skeleton } from "@/components/ui/skeleton"
import { Plus, Users, Trophy, Calendar, Copy, Check } from "lucide-react"
import ProtectedRoute from "@/components/protected-route"
import { MatchUpdateCountdown } from "@/components/match-update-countdown"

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
  participant_count: number
  creator_username: string
  user_points?: number
}

export default function CompetitionsPage() {
  const { user } = useAuth()
  const [myCompetitions, setMyCompetitions] = useState<Competition[]>([])
  const [joinedCompetitions, setJoinedCompetitions] = useState<Competition[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [joinCode, setJoinCode] = useState("")
  const [joinError, setJoinError] = useState<string | null>(null)
  const [joinSuccess, setJoinSuccess] = useState<string | null>(null)
  const [isJoining, setIsJoining] = useState(false)
  const [copiedCode, setCopiedCode] = useState<string | null>(null)
  const supabase = getSupabaseBrowserClient()

  useEffect(() => {
    if (user) {
      fetchCompetitions()
    }
  }, [user])

  const fetchCompetitions = async () => {
    setIsLoading(true)
    try {
      // Fetch competitions created by user
      const { data: createdCompetitions, error: createdError } = await supabase
        .from("competitions")
        .select(`
          *,
          competition_participants(count)
        `)
        .eq("creator_id", user?.id)
        .order("created_at", { ascending: false })

      if (createdError) throw createdError

      // Fetch competitions user has joined
      const { data: joinedData, error: joinedError } = await supabase
        .from("competition_participants")
        .select(`
          total_points,
          competitions(*)
        `)
        .eq("user_id", user?.id)

      if (joinedError) throw joinedError

      // For joined competitions, we need to fetch creator usernames separately
      const joinedCompetitionIds = joinedData?.map((item) => item.competitions.creator_id) || []
      const { data: creatorsData } = await supabase.from("users").select("id, username").in("id", joinedCompetitionIds)

      // Transform joined competitions
      const transformedJoined: Competition[] =
        joinedData?.map((item) => {
          const creator = creatorsData?.find((c) => c.id === item.competitions.creator_id)
          return {
            ...item.competitions,
            participant_count: 0, // We'll fetch this separately if needed
            creator_username: creator?.username || "Unknown",
            user_points: item.total_points,
          }
        }) || []

      // Transform created competitions
      const transformedCreated: Competition[] =
        createdCompetitions?.map((comp) => ({
          ...comp,
          participant_count: comp.competition_participants?.[0]?.count || 0,
          creator_username: "You",
        })) || []

      setMyCompetitions(transformedCreated)
      setJoinedCompetitions(transformedJoined)
    } catch (error) {
      console.error("Error fetching competitions:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const joinCompetition = async () => {
    if (!joinCode.trim()) return

    setIsJoining(true)
    setJoinError(null)
    setJoinSuccess(null)

    try {
      // First, find the competition by invite code
      const { data: competition, error: findError } = await supabase
        .from("competitions")
        .select("*")
        .eq("invite_code", joinCode.trim().toUpperCase())
        .single()

      if (findError || !competition) {
        setJoinError("Invalid invite code")
        return
      }

      // Check if user is already a participant
      const { data: existingParticipant } = await supabase
        .from("competition_participants")
        .select("id")
        .eq("competition_id", competition.id)
        .eq("user_id", user?.id)
        .single()

      if (existingParticipant) {
        setJoinError("You're already a member of this competition")
        return
      }

      // Join the competition
      const { error: joinError } = await supabase.from("competition_participants").insert({
        competition_id: competition.id,
        user_id: user?.id!,
      })

      if (joinError) throw joinError

      setJoinSuccess(`Successfully joined "${competition.name}"!`)
      setJoinCode("")
      fetchCompetitions() // Refresh the list
    } catch (error: any) {
      setJoinError(error.message || "Failed to join competition")
    } finally {
      setIsJoining(false)
    }
  }

  const copyInviteCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code)
      setCopiedCode(code)
      setTimeout(() => setCopiedCode(null), 2000)
    } catch (error) {
      console.error("Failed to copy:", error)
    }
  }

  const deleteCompetition = async (competitionId: number, competitionName: string) => {
    if (!confirm(`Are you sure you want to delete "${competitionName}"? This action cannot be undone.`)) {
      return
    }

    try {
      // First delete all related data in the correct order
      // Delete chat messages
      const { error: chatError } = await supabase.from("chat_messages").delete().eq("competition_id", competitionId)

      if (chatError) {
        console.error("Error deleting chat messages:", chatError)
        // Continue anyway as this might not exist
      }

      // Delete match predictions
      const { error: predictionsError } = await supabase
        .from("match_predictions")
        .delete()
        .eq("competition_id", competitionId)

      if (predictionsError) {
        console.error("Error deleting predictions:", predictionsError)
        // Continue anyway
      }

      // Delete competition participants
      const { error: participantsError } = await supabase
        .from("competition_participants")
        .delete()
        .eq("competition_id", competitionId)

      if (participantsError) {
        console.error("Error deleting participants:", participantsError)
        throw participantsError
      }

      // Finally delete the competition itself
      const { error: competitionError } = await supabase
        .from("competitions")
        .delete()
        .eq("id", competitionId)
        .eq("creator_id", user?.id) // Ensure only creator can delete

      if (competitionError) {
        console.error("Error deleting competition:", competitionError)
        throw competitionError
      }

      // Show success message
      setJoinSuccess(`Competition "${competitionName}" deleted successfully`)

      // Refresh the competitions list
      fetchCompetitions()
    } catch (error: any) {
      console.error("Error deleting competition:", error)
      setJoinError(error.message || "Failed to delete competition")
    }
  }

  return (
    <ProtectedRoute>
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Competitions</h1>
          <Button asChild>
            <Link href="/competitions/create">
              <Plus className="mr-2 h-4 w-4" />
              Create Competition
            </Link>
          </Button>
        </div>

        <Tabs defaultValue="joined" className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-2 mb-6">
            <TabsTrigger value="joined">My Competitions</TabsTrigger>
            <TabsTrigger value="created">Created by Me</TabsTrigger>
          </TabsList>

          <TabsContent value="joined" className="mt-0">
            <div className="grid gap-6">
              {/* Join Competition Card */}
              <Card>
                <CardHeader>
                  <CardTitle>Join a Competition</CardTitle>
                  <CardDescription>Enter an invite code to join a friend's competition</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {joinError && (
                    <Alert variant="destructive">
                      <AlertDescription>{joinError}</AlertDescription>
                    </Alert>
                  )}
                  {joinSuccess && (
                    <Alert>
                      <AlertDescription>{joinSuccess}</AlertDescription>
                    </Alert>
                  )}
                  <div className="flex gap-2">
                    <div className="flex-1">
                      <Label htmlFor="joinCode">Invite Code</Label>
                      <Input
                        id="joinCode"
                        placeholder="Enter invite code"
                        value={joinCode}
                        onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                        maxLength={10}
                      />
                    </div>
                    <div className="flex items-end">
                      <Button onClick={joinCompetition} disabled={isJoining || !joinCode.trim()}>
                        {isJoining ? "Joining..." : "Join"}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Match Update Countdown */}
              <MatchUpdateCountdown />

              {/* Joined Competitions */}
              <div className="grid gap-4">
                {isLoading ? (
                  Array.from({ length: 3 }).map((_, i) => (
                    <Card key={i}>
                      <CardHeader>
                        <Skeleton className="h-6 w-48" />
                        <Skeleton className="h-4 w-32" />
                      </CardHeader>
                      <CardContent>
                        <Skeleton className="h-20 w-full" />
                      </CardContent>
                    </Card>
                  ))
                ) : joinedCompetitions.length > 0 ? (
                  joinedCompetitions.map((competition) => (
                    <CompetitionCard
                      key={competition.id}
                      competition={competition}
                      showInviteCode={false}
                      userPoints={competition.user_points}
                    />
                  ))
                ) : (
                  <Card>
                    <CardContent className="py-10 text-center">
                      <p className="text-muted-foreground">You haven't joined any competitions yet</p>
                      <p className="text-sm text-muted-foreground mt-2">
                        Ask a friend for their invite code or create your own competition
                      </p>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="created" className="mt-0">
            <div className="grid gap-4">
              {isLoading ? (
                Array.from({ length: 2 }).map((_, i) => (
                  <Card key={i}>
                    <CardHeader>
                      <Skeleton className="h-6 w-48" />
                      <Skeleton className="h-4 w-32" />
                    </CardHeader>
                    <CardContent>
                      <Skeleton className="h-20 w-full" />
                    </CardContent>
                  </Card>
                ))
              ) : myCompetitions.length > 0 ? (
                myCompetitions.map((competition) => (
                  <CompetitionCard
                    key={competition.id}
                    competition={competition}
                    showInviteCode={true}
                    onCopyCode={copyInviteCode}
                    copiedCode={copiedCode}
                    onDelete={deleteCompetition}
                    isCreator={true}
                  />
                ))
              ) : (
                <Card>
                  <CardContent className="py-10 text-center">
                    <p className="text-muted-foreground">You haven't created any competitions yet</p>
                    <Button asChild className="mt-4">
                      <Link href="/competitions/create">
                        <Plus className="mr-2 h-4 w-4" />
                        Create Your First Competition
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </ProtectedRoute>
  )
}

function CompetitionCard({
  competition,
  showInviteCode,
  onCopyCode,
  copiedCode,
  userPoints,
  onDelete,
  isCreator = false,
}: {
  competition: Competition
  showInviteCode: boolean
  onCopyCode?: (code: string) => void
  copiedCode?: string | null
  userPoints?: number
  onDelete?: (id: number, name: string) => void
  isCreator?: boolean
}) {
  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <CardTitle className="flex items-center gap-2">
              <Link href={`/competitions/${competition.id}`} className="hover:underline">
                {competition.name}
              </Link>
              {!competition.is_public && <Badge variant="secondary">Private</Badge>}
            </CardTitle>
            <CardDescription>
              Created by {competition.creator_username} • {new Date(competition.created_at).toLocaleDateString()}
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            {userPoints !== undefined && (
              <div className="text-right">
                <div className="text-2xl font-bold">{userPoints}</div>
                <div className="text-xs text-muted-foreground">points</div>
              </div>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {competition.description && <p className="text-muted-foreground mb-4">{competition.description}</p>}

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <Users className="h-4 w-4" />
              <span>{competition.participant_count} participants</span>
            </div>
            <div className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              <span>{competition.season}</span>
            </div>
          </div>

          {showInviteCode && onCopyCode && (
            <div className="flex items-center gap-2">
              <code className="px-2 py-1 bg-muted rounded text-sm font-mono">{competition.invite_code}</code>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onCopyCode(competition.invite_code)}
                className="h-8 w-8"
              >
                {copiedCode === competition.invite_code ? (
                  <Check className="h-4 w-4 text-green-600" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </div>
          )}
        </div>

        <div className="mt-4 flex gap-2">
          <Button asChild className="flex-1">
            <Link href={`/competitions/${competition.id}`}>
              View Competition
              <Trophy className="ml-2 h-4 w-4" />
            </Link>
          </Button>
          {isCreator && onDelete && (
            <Button
              variant="destructive"
              onClick={() => onDelete(competition.id, competition.name)}
              className="px-6"
              size="default"
            >
              Delete
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
