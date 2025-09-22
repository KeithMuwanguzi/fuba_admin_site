'use client'

import { useState, useRef, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { teamsApi } from '@/lib/api/teams'
import { pinataService } from '@/lib/api/pinata'
import type { League, Team } from '@/types'
import Image from 'next/image'
import { TeamLogo } from '@/components/ui/team-logo'

interface EditTeamDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  team: Team
  leagues: League[]
  onTeamUpdated: () => void
}

interface TeamFormData {
  TeamName: string
  LeagueID: number | ''
  HomeVenue: string
  IsActive: boolean
  TeamLogoUrl: string
  logoFile: File | null
}

interface TeamFormErrors {
  TeamName?: string
  LeagueID?: string
  HomeVenue?: string
  TeamLogoUrl?: string
  logoFile?: string
}

export const EditTeamDialog = ({ open, onOpenChange, team, leagues, onTeamUpdated }: EditTeamDialogProps) => {
  const [formData, setFormData] = useState<TeamFormData>({
    TeamName: team.TeamName,
    LeagueID: team.LeagueID,
    HomeVenue: team.HomeVenue,
    IsActive: team.IsActive,
    TeamLogoUrl: team.TeamLogoUrl || '',
    logoFile: null
  })
  const [logoPreview, setLogoPreview] = useState<string | null>(team.TeamLogoUrl || null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<TeamFormErrors>({})

  // Update form data when team prop changes
  useEffect(() => {
    setFormData({
      TeamName: team.TeamName,
      LeagueID: team.LeagueID,
      HomeVenue: team.HomeVenue,
      IsActive: team.IsActive,
      TeamLogoUrl: team.TeamLogoUrl || '',
      logoFile: null
    })
    setLogoPreview(team.TeamLogoUrl || null)
  }, [team])

  const handleInputChange = (field: keyof TeamFormData, value: string | number | boolean | File | null) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    // Clear error when user starts typing
    if (errors[field as keyof TeamFormErrors]) {
      setErrors(prev => ({ ...prev, [field]: undefined }))
    }
  }
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null
    
    if (file) {
      // Update form data with the selected file
      handleInputChange('logoFile', file)
      
      // Create a preview URL
      const previewUrl = URL.createObjectURL(file)
      setLogoPreview(previewUrl)
      
      // Clear any previous errors
      if (errors.logoFile) {
        setErrors(prev => ({ ...prev, logoFile: undefined }))
      }
    }
  }
  
  const triggerFileInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click()
    }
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
      
      let logoUrl = formData.TeamLogoUrl.trim() || null;
      
      // If a file was selected, upload it to Pinata via the service
      if (formData.logoFile) {
        try {
          // Generate a unique filename based on team name and timestamp
          const fileName = `team_logo_${formData.TeamName.replace(/\s+/g, '_').toLowerCase()}_${Date.now()}`;
          
          // Upload the logo using our Pinata service
          logoUrl = await pinataService.uploadFile(formData.logoFile, fileName);
        } catch (uploadError) {
          console.error('Error uploading logo:', uploadError);
          setErrors({ logoFile: 'Failed to upload logo. Please try again.' });
          setLoading(false);
          return;
        }
      }
      
      // Ensure we have all required fields for team update
      const teamData = {
        TeamName: formData.TeamName.trim(),
        LeagueID: Number(formData.LeagueID),
        HomeVenue: formData.HomeVenue.trim(),
        IsActive: formData.IsActive,
        TeamLogoUrl: logoUrl
      }

      await teamsApi.updateTeam(team.TeamID, teamData)
      onTeamUpdated()
      handleClose()
    } catch (error) {
      console.error('Error updating team:', error)
      
      // Handle different types of errors
      let errorMessage = 'Failed to update team. Please try again.'
      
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
      TeamName: team.TeamName,
      LeagueID: team.LeagueID,
      HomeVenue: team.HomeVenue,
      IsActive: team.IsActive,
      TeamLogoUrl: team.TeamLogoUrl || '',
      logoFile: null
    })
    setLogoPreview(team.TeamLogoUrl || null)
    setErrors({})
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogClose onClick={handleClose} />
        <DialogHeader>
          <DialogTitle>Edit Team</DialogTitle>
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

          {/* Current Team Logo */}
          {team.TeamLogoUrl && !formData.logoFile && (
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">
                Current Logo
              </label>
              <div className="flex flex-col items-center gap-2 p-2 border rounded-md">
                <TeamLogo 
                  logoUrl={team.TeamLogoUrl} 
                  teamName={team.TeamName} 
                  size="lg" 
                />
              </div>
            </div>
          )}

          {/* Team Logo Upload */}
          <div className="space-y-2">
            <label htmlFor="logoFile" className="text-sm font-medium text-slate-700">
              {team.TeamLogoUrl ? 'Change Logo (Optional)' : 'Team Logo (Optional)'}
            </label>
            <div className="flex flex-col gap-3">
              {/* Hidden file input */}
              <input
                ref={fileInputRef}
                type="file"
                id="logoFile"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              
              {/* Logo preview for new upload */}
              {formData.logoFile && logoPreview && (
                <div className="flex flex-col items-center gap-2 p-2 border rounded-md">
                  <div className="relative w-32 h-32 overflow-hidden rounded-md">
                    <Image
                      src={logoPreview}
                      alt="Team logo preview"
                      fill
                      style={{ objectFit: 'contain' }}
                    />
                  </div>
                  <Button 
                    type="button" 
                    variant="outline" 
                    size="sm"
                    onClick={() => {
                      setLogoPreview(team.TeamLogoUrl || null);
                      handleInputChange('logoFile', null);
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }}
                  >
                    Remove
                  </Button>
                </div>
              )}
              
              {/* Upload button */}
              <Button
                type="button"
                variant="outline"
                onClick={triggerFileInput}
                className="flex items-center gap-2"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                  <polyline points="17 8 12 3 7 8"></polyline>
                  <line x1="12" y1="3" x2="12" y2="15"></line>
                </svg>
                {team.TeamLogoUrl ? 'Upload New Logo' : 'Upload Logo'}
              </Button>
              
              {errors.logoFile && (
                <p className="text-xs text-red-600">{errors.logoFile}</p>
              )}
            </div>
          </div>
          
          {/* Team Logo URL (Manual entry) */}
          <div className="space-y-2">
            <label htmlFor="logoUrl" className="text-sm font-medium text-slate-700">
              Team Logo URL (Optional, alternative to file upload)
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
              {loading ? 'Updating...' : 'Update Team'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
