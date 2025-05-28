"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useAuth } from "@/components/auth-provider"
import { getSupabaseBrowserClient } from "@/lib/supabase"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Skeleton } from "@/components/ui/skeleton"
import { Trophy, Target } from "lucide-react"
import ProtectedRoute from "@/components/protected-route"

export default function ProfilePage() {
  const { user } = useAuth()
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [profile, setProfile] = useState<any>(null)
  const [formData, setFormData] = useState({
    username: "",
    full_name: "",
  })
  const [competitionStats, setCompetitionStats] = useState({
    totalCompetitions: 0,
    totalPredictions: 0,
    totalPoints: 0,
    correctPredictions: 0,
  })
  const supabase = getSupabaseBrowserClient()

  useEffect(() => {
    if (user) {
      fetchUserProfile()
      fetchCompetitionStats()
    }
  }, [user])

  const fetchUserProfile = async () => {
    setIsLoading(true)
    try {
      const { data, error } = await supabase.from("users").select("*").eq("id", user?.id).single()

      if (error) {
        throw error
      }

      setProfile(data)
      setFormData({
        username: data?.username || "",
        full_name: data?.full_name || "",
      })
    } catch (error: any) {
      console.error("Error fetching profile:", error.message)
    } finally {
      setIsLoading(false)
    }
  }

  const fetchCompetitionStats = async () => {
    try {
      // Get total competitions joined
      const { data: competitions, error: compError } = await supabase
        .from("competition_participants")
        .select("total_points")
        .eq("user_id", user?.id)

      if (compError) throw compError

      // Get total predictions made
      const { data: predictions, error: predError } = await supabase
        .from("match_predictions")
        .select("points_earned")
        .eq("user_id", user?.id)

      if (predError) throw predError

      const totalCompetitions = competitions?.length || 0
      const totalPredictions = predictions?.length || 0
      const totalPoints = competitions?.reduce((sum, comp) => sum + comp.total_points, 0) || 0
      const correctPredictions = predictions?.filter((pred) => pred.points_earned > 0).length || 0

      setCompetitionStats({
        totalCompetitions,
        totalPredictions,
        totalPoints,
        correctPredictions,
      })
    } catch (error) {
      console.error("Error fetching competition stats:", error)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      [name]: value,
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    setError(null)
    setSuccess(null)

    try {
      const { error } = await supabase
        .from("users")
        .update({
          username: formData.username,
          full_name: formData.full_name,
          updated_at: new Date().toISOString(),
        })
        .eq("id", user?.id)

      if (error) {
        throw error
      }

      setSuccess("Profile updated successfully")
      fetchUserProfile()
    } catch (error: any) {
      setError(error.message)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <ProtectedRoute>
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">My Profile</h1>

        <Tabs defaultValue="profile" className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-2 mb-6">
            <TabsTrigger value="profile">Profile Information</TabsTrigger>
            <TabsTrigger value="stats">Prediction Stats</TabsTrigger>
          </TabsList>

          <TabsContent value="profile" className="mt-0">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-4">
                  <Avatar className="h-16 w-16">
                    <AvatarImage src={profile?.avatar_url || ""} alt={profile?.username || ""} />
                    <AvatarFallback className="text-lg">
                      {profile?.username?.substring(0, 2).toUpperCase() || user?.email?.substring(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <CardTitle>{profile?.username || "User"}</CardTitle>
                    <CardDescription>{user?.email}</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {error && (
                  <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}
                {success && (
                  <Alert>
                    <AlertDescription>{success}</AlertDescription>
                  </Alert>
                )}
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="username">Username</Label>
                    <Input
                      id="username"
                      name="username"
                      value={formData.username}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="full_name">Full Name</Label>
                    <Input id="full_name" name="full_name" value={formData.full_name} onChange={handleInputChange} />
                  </div>
                  <Button type="submit" disabled={isSaving}>
                    {isSaving ? "Saving..." : "Save Changes"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="stats" className="mt-0">
            <div className="grid gap-6">
              {/* Stats Overview */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-primary">{competitionStats.totalCompetitions}</div>
                    <div className="text-sm text-muted-foreground">Competitions</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-blue-600">{competitionStats.totalPredictions}</div>
                    <div className="text-sm text-muted-foreground">Predictions</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-green-600">{competitionStats.correctPredictions}</div>
                    <div className="text-sm text-muted-foreground">Correct</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-yellow-600">{competitionStats.totalPoints}</div>
                    <div className="text-sm text-muted-foreground">Total Points</div>
                  </CardContent>
                </Card>
              </div>

              {/* Detailed Stats */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5" />
                    Prediction Performance
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <div className="space-y-4">
                      <Skeleton className="h-20 w-full" />
                      <Skeleton className="h-20 w-full" />
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="flex justify-between items-center p-4 bg-muted rounded-lg">
                        <div>
                          <p className="font-medium">Accuracy Rate</p>
                          <p className="text-sm text-muted-foreground">Percentage of correct predictions</p>
                        </div>
                        <div className="text-2xl font-bold">
                          {competitionStats.totalPredictions > 0
                            ? Math.round(
                                (competitionStats.correctPredictions / competitionStats.totalPredictions) * 100,
                              )
                            : 0}
                          %
                        </div>
                      </div>

                      <div className="flex justify-between items-center p-4 bg-muted rounded-lg">
                        <div>
                          <p className="font-medium">Average Points per Prediction</p>
                          <p className="text-sm text-muted-foreground">Points earned per prediction made</p>
                        </div>
                        <div className="text-2xl font-bold">
                          {competitionStats.totalPredictions > 0
                            ? (competitionStats.totalPoints / competitionStats.totalPredictions).toFixed(1)
                            : "0.0"}
                        </div>
                      </div>

                      {competitionStats.totalPredictions === 0 && (
                        <div className="text-center py-8">
                          <Trophy className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                          <p className="text-muted-foreground mb-4">No predictions made yet</p>
                          <Button asChild>
                            <a href="/competitions">Start Predicting</a>
                          </Button>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </ProtectedRoute>
  )
}
