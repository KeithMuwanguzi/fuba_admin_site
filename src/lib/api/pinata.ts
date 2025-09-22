/**
 * Pinata IPFS Service for file uploads
 * 
 * This service uses the API route to upload files to Pinata
 */

export class PinataService {
  /**
   * Upload a file to Pinata IPFS using the API route
   * @param file The file to upload
   * @param fileName Optional custom file name
   * @returns The IPFS URL of the uploaded file
   */
  async uploadFile(file: File, fileName?: string): Promise<string> {
    try {
      // Create a new File object with the custom name if provided
      const fileToUpload = fileName 
        ? new File([file], fileName, { type: file.type }) 
        : file;
      
      // Create form data for the API request
      const formData = new FormData();
      formData.append('file', fileToUpload);
      
      // Upload the file using the API route
      const response = await fetch('/api/files', {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `Upload failed with status: ${response.status}`);
      }
      
      // The API returns the gateway URL directly
      const url = await response.json();
      return url;
    } catch (error) {
      console.error('Error uploading file to Pinata:', error);
      throw new Error('Failed to upload file to IPFS');
    }
  }

  /**
   * Check if Pinata service is properly configured
   */
  isConfigured(): boolean {
    return true; // Configuration is now handled by the API route
  }
}

// Export singleton instance
export const pinataService = new PinataService();
