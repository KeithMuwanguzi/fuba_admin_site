'use client'

import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { teamsApi } from '@/lib/api/teams'
import type { League, Team } from '@/types'

interface NewTeamDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  leagues: League[]
  onTeamCreated: () => void
}

interface TeamFormData {
  TeamName: string
  LeagueID: number | ''
  HomeVenue: string
  IsActive: boolean
  TeamLogoUrl: string
}

interface TeamFormErrors {
  TeamName?: string
  LeagueID?: string
  HomeVenue?: string
  TeamLogoUrl?: string
}

export const NewTeamDialog = ({ open, onOpenChange, leagues, onTeamCreated }: NewTeamDialogProps) => {
  const [formData, setFormData] = useState<TeamFormData>({
    TeamName: '',
    LeagueID: '',
    HomeVenue: '',
    IsActive: true,
    TeamLogoUrl: ''
  })
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<TeamFormErrors>({})

  const handleInputChange = (field: keyof TeamFormData, value: string | number | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    // Clear error when user starts typing
    // if (errors[field]) {
    //   setErrors(prev => ({ ...prev, [field]: undefined }))
    // }
  }

  const validateForm = (): boolean => {
    const newErrors: TeamFormErrors = {}

    if (!formData.TeamName.trim()) {
      newErrors.TeamName = 'Team name is required'
    }
    if (!formData.LeagueID) {
      newErrors.LeagueID = 'League selection is required'
    }

    if (!formData.HomeVenue.trim()) {
      newErrors.HomeVenue = 'Home venue is required'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).filter(key => newErrors[key as keyof TeamFormErrors]).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }

    // Additional validation to prevent crashes
    if (!formData.LeagueID || isNaN(Number(formData.LeagueID))) {
      setErrors({ LeagueID: 'Please select a valid league' })
      return
    }

    try {
      setLoading(true)
      
      // Ensure we have all required fields for team creation
      const teamData = {
        TeamName: formData.TeamName.trim(),
        LeagueID: Number(formData.LeagueID),
        HomeVenue: formData.HomeVenue.trim(),
        IsActive: formData.IsActive,
        TeamLogoUrl: formData.TeamLogoUrl.trim() || null
      }

      await teamsApi.createTeam(teamData)
      onTeamCreated()
      handleClose()
    } catch (error) {
      console.error('Error creating team:', error)
      
      // Handle different types of errors
      let errorMessage = 'Failed to create team. Please try again.'
      
      if (error instanceof Error) {
        // Check if it's an API error with a message
        if ((error as any).status) {
          errorMessage = `Error ${(error as any).status}: ${error.message}`
        } else {
          errorMessage = error.message
        }
      }
      
      // Set a user-friendly error message
      setErrors({ TeamName: errorMessage })
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    setFormData({
      TeamName: '',
      LeagueID: '',
      HomeVenue: '',
      IsActive: true,
      TeamLogoUrl: ''
    })
    setErrors({})
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogClose onClick={handleClose} />
        <DialogHeader>
          <DialogTitle>Add New Team</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Team Name */}
          <div className="space-y-2">
            <label htmlFor="teamName" className="text-sm font-medium text-slate-700">
              Team Name *
            </label>
            <Input
              id="teamName"
              value={formData.TeamName}
              onChange={(e) => handleInputChange('TeamName', e.target.value)}
              placeholder="Enter team name"
              className={`${errors.TeamName ? 'border-red-300 focus:border-red-500' : ''}`}
            />
            {errors.TeamName && (
              <p className="text-xs text-red-600">{errors.TeamName}</p>
            )}
          </div>

          {/* League Selection */}
          <div className="space-y-2">
            <label htmlFor="league" className="text-sm font-medium text-slate-700">
              League *
            </label>
            <select
              id="league"
              value={formData.LeagueID}
              onChange={(e) => handleInputChange('LeagueID', parseInt(e.target.value) || '')}
              className={`w-full px-3 py-2 text-sm border rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                errors.LeagueID ? 'border-red-300' : 'border-slate-200'
              }`}
            >
              <option value="">Select a league</option>
              {leagues
                .sort((a, b) => a.LeagueName.localeCompare(b.LeagueName))
                .map((league) => (
                <option key={league.LeagueID} value={league.LeagueID}>
                  {league.LeagueName} ({league.NickName})
                </option>
              ))}
            </select>
            {errors.LeagueID && (
              <p className="text-xs text-red-600">{errors.LeagueID}</p>
            )}
          </div>

          {/* Home Venue */}
          <div className="space-y-2">
            <label htmlFor="homeVenue" className="text-sm font-medium text-slate-700">
              Home Venue *
            </label>
            <Input
              id="homeVenue"
              value={formData.HomeVenue}
              onChange={(e) => handleInputChange('HomeVenue', e.target.value)}
              placeholder="Enter home venue"
              className={`${errors.HomeVenue ? 'border-red-300 focus:border-red-500' : ''}`}
            />
            {errors.HomeVenue && (
              <p className="text-xs text-red-600">{errors.HomeVenue}</p>
            )}
          </div>

          {/* Team Logo URL */}
          <div className="space-y-2">
            <label htmlFor="logoUrl" className="text-sm font-medium text-slate-700">
              Team Logo URL (Optional)
            </label>
            <Input
              id="logoUrl"
              value={formData.TeamLogoUrl}
              onChange={(e) => handleInputChange('TeamLogoUrl', e.target.value)}
              placeholder="Enter logo URL"
              type="url"
            />
          </div>

          {/* Active Status */}
          <div className="flex items-center space-x-2">
            <input
              id="isActive"
              type="checkbox"
              checked={formData.IsActive}
              onChange={(e) => handleInputChange('IsActive', e.target.checked)}
              className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
            />
            <label htmlFor="isActive" className="text-sm font-medium text-slate-700">
              Team is active
            </label>
          </div>

          <DialogFooter className="pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {loading ? 'Creating...' : 'Create Team'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
