'use client'

import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { playersApi } from '@/lib/api/players'
import type { Team, AddPlayerDto } from '@/types'

interface NewPlayerDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  teams: Team[]
  onPlayerCreated: () => void
}

interface PlayerFormData {
  Username: string
  Email: string
  TeamID: number | ''
  FirstName: string
  LastName: string
  DOB: string
  Position: string
  JerseyNumber: number | ''
  HeightCM: number | ''
  WeightKG: number | ''
}

interface PlayerFormErrors {
  Username?: string
  Email?: string
  TeamID?: string
  FirstName?: string
  LastName?: string
  DOB?: string
  Position?: string
  JerseyNumber?: string
  HeightCM?: string
  WeightKG?: string
}

export const NewPlayerDialog = ({ open, onOpenChange, teams, onPlayerCreated }: NewPlayerDialogProps) => {
  const [formData, setFormData] = useState<PlayerFormData>({
    Username: '',
    Email: '',
    TeamID: '',
    FirstName: '',
    LastName: '',
    DOB: '',
    Position: '',
    JerseyNumber: '',
    HeightCM: '',
    WeightKG: ''
  })
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<PlayerFormErrors>({})

  const handleInputChange = (field: keyof PlayerFormData, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }))
    }
  }

  const validateForm = (): boolean => {
    const newErrors: PlayerFormErrors = {}

    if (!formData.Username.trim()) {
      newErrors.Username = 'Username is required'
    }
    if (!formData.Email.trim()) {
      newErrors.Email = 'Email is required'
    } else if (!/\S+@\S+\.\S+/.test(formData.Email)) {
      newErrors.Email = 'Email is invalid'
    }
    if (!formData.TeamID) {
      newErrors.TeamID = 'Team selection is required'
    }
    if (!formData.FirstName.trim()) {
      newErrors.FirstName = 'First name is required'
    }
    if (!formData.LastName.trim()) {
      newErrors.LastName = 'Last name is required'
    }
    if (!formData.DOB) {
      newErrors.DOB = 'Date of birth is required'
    }
    if (!formData.Position) {
      newErrors.Position = 'Position is required'
    }

    // Validate jersey number - now required
    if (formData.JerseyNumber === '' || isNaN(Number(formData.JerseyNumber)) || Number(formData.JerseyNumber) < 0 || Number(formData.JerseyNumber) > 99) {
      newErrors.JerseyNumber = 'Jersey number is required and must be between 0 and 99'
    }

    // Validate height - now required
    if (formData.HeightCM === '' || isNaN(Number(formData.HeightCM)) || Number(formData.HeightCM) <= 0) {
      newErrors.HeightCM = 'Height is required and must be a positive number'
    }

    // Validate weight - now required
    if (formData.WeightKG === '' || isNaN(Number(formData.WeightKG)) || Number(formData.WeightKG) <= 0) {
      newErrors.WeightKG = 'Weight is required and must be a positive number'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).filter(key => newErrors[key as keyof PlayerFormErrors]).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }

    // Additional validation to prevent crashes
    if (!formData.TeamID || isNaN(Number(formData.TeamID))) {
      setErrors({ TeamID: 'Please select a valid team' })
      return
    }

    try {
      setLoading(true)
      
      // Prepare player data for API
      const playerData: AddPlayerDto = {
        Username: formData.Username.trim(),
        Email: formData.Email.trim(),
        TeamID: Number(formData.TeamID),
        FirstName: formData.FirstName.trim(),
        LastName: formData.LastName.trim(),
        DOB: formData.DOB,
        Position: formData.Position,
        JerseyNumber: Number(formData.JerseyNumber),
        HeightCM: Number(formData.HeightCM),
        WeightKG: Number(formData.WeightKG)
      }

      await playersApi.createPlayer(playerData)
      onPlayerCreated()
      handleClose()
    } catch (error) {
      console.error('Error creating player:', error)
      
      // Handle different types of errors
      let errorMessage = 'Failed to create player. Please try again.'
      
      if (error instanceof Error) {
        // Check if it's an API error with a message
        if ((error as any).status) {
          errorMessage = `Error ${(error as any).status}: ${error.message}`
        } else {
          errorMessage = error.message
        }
      }
      
      // Set a user-friendly error message
      setErrors({ Username: errorMessage })
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    setFormData({
      Username: '',
      Email: '',
      TeamID: '',
      FirstName: '',
      LastName: '',
      DOB: '',
      Position: '',
      JerseyNumber: '',
      HeightCM: '',
      WeightKG: ''
    })
    setErrors({})
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogClose onClick={handleClose} />
        <DialogHeader>
          <DialogTitle>Add New Player</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Username */}
            <div className="space-y-2">
              <label htmlFor="username" className="text-sm font-medium text-slate-700">
                Username *
              </label>
              <Input
                id="username"
                value={formData.Username}
                onChange={(e) => handleInputChange('Username', e.target.value)}
                placeholder="Enter username"
                className={`${errors.Username ? 'border-red-300 focus:border-red-500' : ''}`}
              />
              {errors.Username && (
                <p className="text-xs text-red-600">{errors.Username}</p>
              )}
            </div>

            {/* Email */}
            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium text-slate-700">
                Email *
              </label>
              <Input
                id="email"
                type="email"
                value={formData.Email}
                onChange={(e) => handleInputChange('Email', e.target.value)}
                placeholder="Enter email address"
                className={`${errors.Email ? 'border-red-300 focus:border-red-500' : ''}`}
              />
              {errors.Email && (
                <p className="text-xs text-red-600">{errors.Email}</p>
              )}
            </div>

            {/* First Name */}
            <div className="space-y-2">
              <label htmlFor="firstName" className="text-sm font-medium text-slate-700">
                First Name *
              </label>
              <Input
                id="firstName"
                value={formData.FirstName}
                onChange={(e) => handleInputChange('FirstName', e.target.value)}
                placeholder="Enter first name"
                className={`${errors.FirstName ? 'border-red-300 focus:border-red-500' : ''}`}
              />
              {errors.FirstName && (
                <p className="text-xs text-red-600">{errors.FirstName}</p>
              )}
            </div>

            {/* Last Name */}
            <div className="space-y-2">
              <label htmlFor="lastName" className="text-sm font-medium text-slate-700">
                Last Name *
              </label>
              <Input
                id="lastName"
                value={formData.LastName}
                onChange={(e) => handleInputChange('LastName', e.target.value)}
                placeholder="Enter last name"
                className={`${errors.LastName ? 'border-red-300 focus:border-red-500' : ''}`}
              />
              {errors.LastName && (
                <p className="text-xs text-red-600">{errors.LastName}</p>
              )}
            </div>

            {/* Team Selection */}
            <div className="space-y-2">
              <label htmlFor="team" className="text-sm font-medium text-slate-700">
                Team *
              </label>
              <select
                id="team"
                value={formData.TeamID}
                onChange={(e) => handleInputChange('TeamID', parseInt(e.target.value) || '')}
                className={`w-full px-3 py-2 text-sm border rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  errors.TeamID ? 'border-red-300' : 'border-slate-200'
                }`}
              >
                <option value="">Select a team</option>
                {teams
                  .sort((a, b) => a.TeamName.localeCompare(b.TeamName))
                  .map((team) => (
                  <option key={team.TeamID} value={team.TeamID}>
                    {team.TeamName} ({team.LeagueName})
                  </option>
                ))}
              </select>
              {errors.TeamID && (
                <p className="text-xs text-red-600">{errors.TeamID}</p>
              )}
            </div>

            {/* Date of Birth */}
            <div className="space-y-2">
              <label htmlFor="dob" className="text-sm font-medium text-slate-700">
                Date of Birth *
              </label>
              <Input
                id="dob"
                type="date"
                value={formData.DOB}
                onChange={(e) => handleInputChange('DOB', e.target.value)}
                className={`${errors.DOB ? 'border-red-300 focus:border-red-500' : ''}`}
              />
              {errors.DOB && (
                <p className="text-xs text-red-600">{errors.DOB}</p>
              )}
            </div>

            {/* Position */}
            <div className="space-y-2">
              <label htmlFor="position" className="text-sm font-medium text-slate-700">
                Position *
              </label>
              <select
                id="position"
                value={formData.Position}
                onChange={(e) => handleInputChange('Position', e.target.value)}
                className={`w-full px-3 py-2 text-sm border rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  errors.Position ? 'border-red-300' : 'border-slate-200'
                }`}
              >
                <option value="">Select a position</option>
                <option value="Point Guard">Point Guard</option>
                <option value="Shooting Guard">Shooting Guard</option>
                <option value="Small Forward">Small Forward</option>
                <option value="Power Forward">Power Forward</option>
                <option value="Center">Center</option>
              </select>
              {errors.Position && (
                <p className="text-xs text-red-600">{errors.Position}</p>
              )}
            </div>

            {/* Jersey Number */}
            <div className="space-y-2">
              <label htmlFor="jerseyNumber" className="text-sm font-medium text-slate-700">
                Jersey Number *
              </label>
              <Input
                id="jerseyNumber"
                type="number"
                min="0"
                max="99"
                value={formData.JerseyNumber}
                onChange={(e) => handleInputChange('JerseyNumber', e.target.value)}
                placeholder="0-99"
                className={`${errors.JerseyNumber ? 'border-red-300 focus:border-red-500' : ''}`}
              />
              {errors.JerseyNumber && (
                <p className="text-xs text-red-600">{errors.JerseyNumber}</p>
              )}
            </div>

            {/* Height */}
            <div className="space-y-2">
              <label htmlFor="height" className="text-sm font-medium text-slate-700">
                Height (cm) *
              </label>
              <Input
                id="height"
                type="number"
                min="1"
                step="0.1"
                value={formData.HeightCM}
                onChange={(e) => handleInputChange('HeightCM', e.target.value)}
                placeholder="e.g., 185.5"
                className={`${errors.HeightCM ? 'border-red-300 focus:border-red-500' : ''}`}
              />
              {errors.HeightCM && (
                <p className="text-xs text-red-600">{errors.HeightCM}</p>
              )}
            </div>

            {/* Weight */}
            <div className="space-y-2">
              <label htmlFor="weight" className="text-sm font-medium text-slate-700">
                Weight (kg) *
              </label>
              <Input
                id="weight"
                type="number"
                min="1"
                step="0.1"
                value={formData.WeightKG}
                onChange={(e) => handleInputChange('WeightKG', e.target.value)}
                placeholder="e.g., 75.5"
                className={`${errors.WeightKG ? 'border-red-300 focus:border-red-500' : ''}`}
              />
              {errors.WeightKG && (
                <p className="text-xs text-red-600">{errors.WeightKG}</p>
              )}
            </div>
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
              {loading ? 'Creating...' : 'Create Player'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
