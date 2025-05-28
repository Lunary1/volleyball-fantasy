"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/components/auth-provider"
import { getSupabaseBrowserClient } from "@/lib/supabase"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ArrowLeft, Users } from "lucide-react"
import Link from "next/link"
import ProtectedRoute from "@/components/protected-route"

export default function CreateCompetitionPage() {
  const router = useRouter()
  const { user } = useAuth()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    isPublic: false,
    maxParticipants: 20,
  })
  const supabase = getSupabaseBrowserClient()

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      [name]: value,
    })
  }

  const handleSwitchChange = (checked: boolean) => {
    setFormData({
      ...formData,
      isPublic: checked,
    })
  }

  const handleMaxParticipantsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = Number.parseInt(e.target.value) || 20
    setFormData({
      ...formData,
      maxParticipants: Math.max(2, Math.min(100, value)),
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    if (!formData.name.trim()) {
      setError("Competition name is required")
      setIsLoading(false)
      return
    }

    try {
      // Create the competition
      const { data: competition, error: competitionError } = await supabase
        .from("competitions")
        .insert({
          name: formData.name.trim(),
          description: formData.description.trim() || null,
          creator_id: user?.id!,
          is_public: formData.isPublic,
          max_participants: formData.maxParticipants,
          season: "2025-2026",
        })
        .select()
        .single()

      if (competitionError) throw competitionError

      // Add the creator as a participant
      const { error: participantError } = await supabase.from("competition_participants").insert({
        competition_id: competition.id,
        user_id: user?.id!,
      })

      if (participantError) throw participantError

      // Redirect to the competition page
      router.push(`/competitions/${competition.id}`)
    } catch (error: any) {
      console.error("Error creating competition:", error)
      setError(error.message || "Failed to create competition")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <ProtectedRoute>
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/competitions">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <h1 className="text-3xl font-bold">Create Competition</h1>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Competition Details
            </CardTitle>
            <CardDescription>Create a private competition to compete with friends on match predictions</CardDescription>
          </CardHeader>
          <CardContent>
            {error && (
              <Alert variant="destructive" className="mb-6">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name">Competition Name *</Label>
                <Input
                  id="name"
                  name="name"
                  placeholder="e.g., Friends Volleyball Predictions"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  name="description"
                  placeholder="Optional description for your competition"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="maxParticipants">Maximum Participants</Label>
                <Input
                  id="maxParticipants"
                  name="maxParticipants"
                  type="number"
                  min="2"
                  max="100"
                  value={formData.maxParticipants}
                  onChange={handleMaxParticipantsChange}
                />
                <p className="text-sm text-muted-foreground">Between 2 and 100 participants</p>
              </div>

              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div className="space-y-1">
                  <Label htmlFor="isPublic">Public Competition</Label>
                  <p className="text-sm text-muted-foreground">Allow anyone to find and join this competition</p>
                </div>
                <Switch id="isPublic" checked={formData.isPublic} onCheckedChange={handleSwitchChange} />
              </div>

              <div className="bg-muted p-4 rounded-lg">
                <h3 className="font-medium mb-2">How it works:</h3>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Predict the winner of each match to earn 3 points</li>
                  <li>• Get the exact set scores right for bonus 2 points per set</li>
                  <li>• Compete with friends on the weekly leaderboard</li>
                  <li>• Share your invite code to let others join</li>
                </ul>
              </div>

              <div className="flex gap-4">
                <Button type="button" variant="outline" asChild className="flex-1">
                  <Link href="/competitions">Cancel</Link>
                </Button>
                <Button type="submit" disabled={isLoading} className="flex-1">
                  {isLoading ? "Creating..." : "Create Competition"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </ProtectedRoute>
  )
}
